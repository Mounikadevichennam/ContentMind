# ContentMind – AI-Powered Content Strategy Agent

ContentMind is an AI-powered content strategy agent workspace for shaping brand-aware content. Each team member owns a separate top-level folder to reduce merge conflicts.

## Core technology

- **Frontend:** React
- **Backend:** Python and FastAPI
- **Language model:** Groq LLM
- **Memory:** Hindsight Memory System
- **Database:** PostgreSQL

## Folder ownership

| Folder | Owner | Scope |
| --- | --- | --- |
| `frontend/` | Manohar | React and Tailwind UI |
| `backend/` | Mounika | FastAPI, PostgreSQL, APIs, and CSV processing |
| `ai_engine/` | Madhulika | Groq LLM, strategy engine, and prompts |
| `hindsight_engine/` | Nishitha | Hindsight Memory: retain, recall, and reflect |
| `datasets/` | Rakesh | Sample data, CSVs, and metrics scripts |

## Project structure

```text
frontend/          React application, pages, and API client
backend/           FastAPI application, database setup, and API modules
ai_engine/         Groq integration, strategy logic, and prompts
hindsight_engine/  Hindsight memory integration and configuration
datasets/          Sample brand and campaign data
```

## Getting started

Configure the values in `backend/.env`, install backend dependencies with
`pip install -r backend/requirements.txt`, and run the API with
`uvicorn app.main:app --reload` from the `backend/` directory.

Install frontend dependencies with `npm install` from `frontend/`, then run
`npm run dev`.
