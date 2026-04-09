# Docker Deployment for Render.com - TODO

Status: In progress

**Planned Steps:**
1. [✅] Create Dockerfile at root (multi-stage: frontend build + Python backend)
2. [✅] Edit `backend/main.py` to serve frontend static files from `/frontend/dist`
3. [✅] Create `.dockerignore` at root
4. [ ] Test local: `docker build -t llm-app .` and `docker run -p 3000: $PORT ...`
5. [ ] Deploy to Render: Push repo, create Docker Web Service, set GEMINI_API_KEY env var

**Completed:** None yet

