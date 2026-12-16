# ContentMind – AI-Powered Content Strategy Agent

ContentMind is a workspace for shaping brand-aware content strategies with an AI agent. This repository contains the frontend, API, AI integration, and starter campaign data.

## Core technology

- **Frontend:** React
- **Backend:** Python and FastAPI
- **Language model:** Groq LLM
- **Memory:** Hindsight Memory System
- **Database:** PostgreSQL

## Project structure

```text
frontend/   React application, pages, and API client
backend/    FastAPI application, database setup, and API modules
ai_engine/  LLM integration, strategy logic, and prompts
datasets/   Sample campaign data
```

## Getting started

Configure the values in `backend/.env`, install backend dependencies with
`pip install -r backend/requirements.txt`, and run the API with
`uvicorn app.main:app --reload` from the `backend/` directory.

Install frontend dependencies with `npm install` from `frontend/`, then run
`npm run dev`.
