# Synthetix AI: Immersive 3D Interview Simulator

Synthetix AI is a high-performance, full-stack application designed to help job seekers prepare for technical and behavioral interviews using the power of Google's Gemini 2.0 Flash LLM. Featuring a premium, interactive 3D interface, it simulates a real-world interview experience followed by a comprehensive performance evaluation.

![Project Preview](https://via.placeholder.com/800x450/0b0c10/66fcf1?text=Synthetix+AI+Immersive+Experience)

## 🚀 "Job-Ready" Features

- **Multi-Agent Architecture**: Uses two distinct LLM personas—an **Interviewer Agent** (focused on challenging the candidate) and an **Evaluator Agent** (focused on generating detailed feedback).
- **3D Immersive UI**: Built with `React Three Fiber` and `Drei` to create a modern, high-end user experience that stands out in a portfolio.
- **Real-Time Streaming Simulation**: Mimics a live chat environment with professional, context-aware responses.
- **Detailed Evaluation Module**: Provides an executive summary, highlights strengths, identifies areas for improvement, and scores the user across Communications, Technical Depth, and Confidence.
- **Contextual State Management**: The AI remembers the context of the conversation and asks relevant follow-up questions.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), React Three Fiber (3D), CSS Modules (Glassmorphism), Lucide Icons.
- **Backend**: Python (FastAPI), Google GenAI SDK.
- **LLM**: Gemini 2.0 Flash (for low latency and advanced reasoning).
- **Style**: Dark Mode, Glassmorphism, Dynamic 3D lighting.

## 📋 Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (3.12+)
- Google Gemini API Key (Get one at [aistudio.google.com](https://aistudio.google.com))

### 1. Clone & Setup Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate   # For Windows
source venv/bin/activate  # For Mac/Linux
pip install -r requirements.txt
```
Create a `.env` file in the `backend/` directory:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

### 2. Setup Frontend
```bash
cd frontend
npm install
```

### 3. Run the Application
You can use the provided startup script (Windows):
```bash
./start_app.bat
```
Or run them manually:
- **Backend**: `uvicorn main:app --reload` (in `backend/`)
- **Frontend**: `npm run dev` (in `frontend/`)

## 💡 Why this project is "Job Ready"?

This project demonstrates several key skills that hiring managers look for in AI/LLM engineers:
1. **Model Orchestration**: Moving beyond simple prompts into multi-step agentic workflows.
2. **Prompt Engineering**: Crafting complex system instructions for specific personas.
3. **Full-Stack Proficiency**: Seamlessly connecting a fast FastAPI backend with a highly interactive frontend.
4. **Performance & UX**: Implementing loading states, smooth transitions, and a premium visual aesthetic.

---
Built with ❤️ by [Your Name]
