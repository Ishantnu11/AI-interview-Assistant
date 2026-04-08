from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import google.generativeai as genai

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

def get_working_model():
    """Dynamically finds a working model name to avoid 404s."""
    try:
        # Preferred models in order
        preferred = ["models/gemini-1.5-flash", "models/gemini-1.5-pro", "models/gemini-pro"]
        all_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        
        for p in preferred:
            if p in all_models:
                return p
        return all_models[0] if all_models else "gemini-1.5-flash"
    except:
        return "gemini-1.5-flash"

@app.post("/api/chat")
async def chat_with_agent(request: InterviewRequest):
    if not api_key: return {"reply": "API Key Missing!"}

    try:
        model_name = get_working_model()
        model = genai.GenerativeModel(model_name=model_name)
        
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
        response = chat.send_message(user_input)
        
        return {"reply": response.text}
    except Exception as e:
        print(f"Chat Error: {str(e)}")
        return {"reply": f"AI unavailable. Error: {str(e)[:40]}"}

@app.post("/api/evaluate")
async def evaluate_interview(request: InterviewRequest):
    try:
        transcript = "\n".join([f"{msg.role.upper()}: {msg.content}" for msg in request.messages])
        prompt = f"Evaluate this interview for {request.job_role} in Markdown:\n\n{transcript}"
        model = genai.GenerativeModel(get_working_model())
        response = model.generate_content(prompt)
        return {"evaluation": response.text}
    except:
        return {"evaluation": "Evaluation error."}
