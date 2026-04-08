from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Interview Simulator API")

# Setup CORS to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, lock this down!
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AI Interview Simulator Backend Server is Running!"}

class ChatMessage(BaseModel):
    role: str
    content: str
    
class InterviewRequest(BaseModel):
    messages: list[ChatMessage]
    job_role: str
    interview_type: str
    
@app.post("/api/chat")
def chat_with_agent(request: InterviewRequest):
    # TODO: Integrate the actual AI logic here
    # For now, just echo back safely
    return {
        "reply": f"Excellent point! Let's explore your experience as a {request.job_role}. Can you tell me about a time you solved a complex problem?"
    }
