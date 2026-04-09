from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import google.generativeai as genai
from fastapi.staticfiles import StaticFiles

load_dotenv()

app = FastAPI(title="AI Interview Simulator API")

# Setup CORS to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve frontend build statically at root (SPA mode)
app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="static")

# Initialize Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    api_key = api_key.strip()
    genai.configure(api_key=api_key)
else:
    print("WARNING: GEMINI_API_KEY not found in .env file.")

class ChatMessage(BaseModel):
    role: str
    content: str

class InterviewRequest(BaseModel):
    messages: list[ChatMessage]
    job_role: str
    interview_type: str

@app.get("/")
def read_root():
    return {"message": "AI Interview Simulator Backend Server is Running!"}

def get_system_prompt(job_role: str, interview_type: str) -> str:
    return f"You are an expert interviewer for a {job_role} position. Conducting a {interview_type} mock interview. Ask one professional question at a time."

import time

# Hardcoded model to avoid wasting quota on list_models() calls
MODEL_NAME = "gemini-2.0-flash"

def call_with_retry(func, max_retries=3, base_delay=2):
    """Call a Gemini API function with exponential backoff retry for rate limits."""
    for attempt in range(max_retries):
        try:
            return func()
        except Exception as e:
            error_str = str(e)
            is_rate_limit = "429" in error_str or "quota" in error_str.lower() or "resource" in error_str.lower()
            if is_rate_limit and attempt < max_retries - 1:
                delay = base_delay * (2 ** attempt)
                print(f"Rate limited (attempt {attempt+1}/{max_retries}), retrying in {delay}s...")
                time.sleep(delay)
            else:
                raise

@app.post("/api/chat")
async def chat_with_agent(request: InterviewRequest):
    if not api_key: return {"reply": "API Key Missing!"}

    try:
        model = genai.GenerativeModel(model_name=MODEL_NAME)
        
        system_prompt = get_system_prompt(request.job_role, request.interview_type)
        history = [
            {"role": "user", "parts": [f"System Instruction: {system_prompt}"]},
            {"role": "model", "parts": ["Understood. Let's begin."]}
        ]
        
        for msg in request.messages[:-1]: 
            role = "user" if msg.role == "user" else "model"
            history.append({"role": role, "parts": [msg.content]})

        user_input = request.messages[-1].content
        chat = model.start_chat(history=history)
        response = call_with_retry(lambda: chat.send_message(user_input))
        
        return {"reply": response.text}
    except Exception as e:
        print(f"Chat Error: {str(e)}")
        return {"reply": f"AI unavailable. Error: {str(e)[:40]}"}

@app.post("/api/evaluate")
async def evaluate_interview(request: InterviewRequest):
    try:
        transcript = "\n".join([f"{msg.role.upper()}: {msg.content}" for msg in request.messages])
        prompt = f"Evaluate this interview for {request.job_role} in Markdown:\n\n{transcript}"
        model = genai.GenerativeModel(MODEL_NAME)
        response = call_with_retry(lambda: model.generate_content(prompt))
        return {"evaluation": response.text}
    except Exception as e:
        print(f"Evaluation Error: {str(e)}")
        return {"evaluation": f"Evaluation error: {str(e)[:100]}"}
