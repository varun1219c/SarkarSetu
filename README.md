# Sahayak AI

**AI-powered, multilingual assistant that helps Indian citizens discover the government welfare schemes they're eligible for.**

Sahayak (Hindi/Telugu for "helper") pairs a fast, explainable rule-based eligibility engine with a conversational, self-healing RAG assistant — so a citizen can either fill in a quick profile or just ask a question in English, Hindi, or Telugu, and get a grounded answer backed by real scheme data.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
  - [1. Node.js Gateway](#1-nodejs-gateway-backend)
  - [2. Python AI Service](#2-python-ai-service-scheme_backend)
  - [3. React Frontend](#3-react-frontend-sahayak-frontend)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [The Agentic RAG Pipeline](#the-agentic-rag-pipeline)
- [Eligibility Scoring](#eligibility-scoring)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)

---

## Overview

The platform is split into three independently deployable services:

| Service | Folder | Stack | Responsibility |
|---|---|---|---|
| **Frontend** | `sahayak-frontend/` | React 18 + Vite + Tailwind CSS | Citizen-facing dashboard: browse schemes, check eligibility, chat with the AI, manage saved schemes |
| **Backend / Gateway** | `backend/` | Node.js + Express + MongoDB | Auth (JWT + bcrypt), persists chat history & saved schemes, proxies AI requests |
| **AI Service** | `scheme_backend/` | Python + FastAPI + LangGraph + FAISS + Gemini | Agentic RAG chat pipeline + deterministic eligibility scoring |

The browser only ever talks to the Express gateway. The gateway forwards natural-language questions to the FastAPI AI service, which is the only component that calls the Google Gemini API.

## Architecture

```
React Frontend (sahayak-frontend, Vite + Tailwind)
        |
        |  Axios (JWT bearer token)
        v
Express REST API  (backend)  ─── MongoDB (Mongoose)
  /api/auth   /api/chat   /api/saved-schemes
        |
        |  HTTP (AI_SERVICE_URL)
        v
FastAPI AI Service (scheme_backend)
  /api/chat   /api/eligibility/check   /api/schemes
        |                     |
        v                     v
  LangGraph Agentic RAG   Rule-based Eligibility
  (FAISS + Gemini)        Scoring (services/eligibility.py)
```

What makes the assistant more than a plain chatbot is that its RAG pipeline **checks itself** before responding:

```
detect language → retrieve (FAISS) → grade relevance
        │no                              │yes
        v                                v
  rewrite query & retry            generate answer
  (max 2 retries)                        │
                                          v
                                 check for hallucination
                                    │no          │yes
                                    v             v
                             retry retrieval   translate back
                             (max 2, then       to citizen's
                              answer gracefully)   language
```

## Tech Stack

**Frontend**
- React 18, Vite, Tailwind CSS
- react-router-dom v6 (route guards: `ProtectedRoute` / `PublicRoute`)
- Axios (JWT-attaching interceptor), lucide-react icons

**Backend / Gateway**
- Express 5, Mongoose 9, MongoDB
- jsonwebtoken (7-day JWT), bcryptjs (10 salt rounds)
- axios (calls the Python AI service)

**AI Service**
- FastAPI + Uvicorn
- LangChain + LangGraph (agentic pipeline orchestration)
- FAISS (`faiss-cpu`) vector store
- Google Gemini — `gemini-2.5-flash` (generation), `gemini-embedding-001` (embeddings)
- `langdetect` for language detection (English / Hindi / Telugu)

## Repository Structure

```
backend/                      Node.js / Express gateway
├── .env
└── src/
    ├── app.js                Express app, CORS, route mounting
    ├── server.js             Entry point — connects DB, starts server
    ├── config/db.js          Mongoose connection
    ├── controllers/          authController, chatController, savedSchemeController
    ├── middleware/           authMiddleware.js (protect())
    ├── models/               User.js, Chat.js, SavedScheme.js
    ├── routes/                authRoutes, chatRoutes, savedSchemeRoutes
    ├── services/aiService.js  axios client → Python AI service
    ├── utils/generateToken.js
    └── validations/

scheme_backend/               Python / FastAPI AI microservice
├── .env
├── requirements.txt
├── app/
│   ├── main.py               FastAPI app + route handlers
│   ├── config.py             Env-driven settings
│   ├── models.py             Pydantic schemas
│   ├── data/schemes_sample.json
│   ├── rag/
│   │   ├── state.py          GraphState (LangGraph shared state)
│   │   ├── graph.py          build_graph() — wires the StateGraph
│   │   ├── nodes.py          detect / retrieve / grade / rewrite / generate / check / translate
│   │   └── vectorstore.py    FAISS build/load, incremental re-embedding, rate-limit backoff
│   └── services/eligibility.py   Deterministic scoring engine
└── scripts/build_index.py    CLI to build/update the FAISS index

sahayak-frontend/             React + Vite dashboard
└── src/
    ├── components/layout/    DashboardLayout, Header, Sidebar
    ├── components/ui/        SchemeCard, StatCard, CategoryCard
    ├── context/AuthContext.jsx
    ├── data/mockData.js       Placeholder data (Applications/Documents/Notifications)
    ├── pages/                 One file per route
    ├── services/api.js        Axios instance + grouped API calls
    ├── App.jsx                Route table + guards
    └── main.jsx
```

## Getting Started

Prerequisites: **Node.js 18+**, **Python 3.12**, a **MongoDB** instance (Atlas or local), and a **Google Gemini API key**.

### 1. Node.js Gateway (`backend`)

```bash
cd backend
npm install
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, AI_SERVICE_URL
npm run dev                # nodemon src/server.js → http://localhost:5000
```

### 2. Python AI Service (`scheme_backend`)

```bash
cd scheme_backend
python -m venv venv
source venv/bin/activate   # venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env       # fill in GOOGLE_API_KEY
python scripts/build_index.py    # builds the FAISS index (incremental — safe to re-run)
uvicorn app.main:app --reload --port 8000
```

### 3. React Frontend (`sahayak-frontend`)

```bash
cd sahayak-frontend
npm install
cp .env.example .env       # set VITE_API_BASE_URL
npm run dev                 # Vite dev server → http://localhost:5173
```

Then open the frontend, register a citizen, and try **Eligibility Check** and **AI Assistant**.

## Environment Variables

**`backend/.env`**
```env
PORT=5000
MONGO_URI=<your MongoDB connection string>
AI_SERVICE_URL=<URL of the Python FastAPI AI service>
JWT_SECRET=<a strong random secret>
```

**`scheme_backend/.env`**
```env
GOOGLE_API_KEY=<your Google Gemini API key>
FAISS_INDEX_PATH=./faiss_index
SCHEMES_DATA_PATH=./app/data/schemes_sample.json
EMBED_BATCH_SIZE=10        # lower this if you hit 429 rate-limit errors
EMBED_DELAY_SECONDS=15     # raise this if you hit 429 rate-limit errors
```

**`sahayak-frontend/.env`**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## API Reference

### Node.js Gateway — base `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Health check |
| POST | `/api/auth/register` | No | Register a new citizen |
| POST | `/api/auth/login` | No | Login, returns JWT + user |
| GET | `/api/auth/profile` | Yes | Get authenticated user's profile |
| POST | `/api/chat` | Yes | Ask the AI assistant; persists the exchange |
| GET | `/api/chat/history` | Yes | Get chat history (newest first) |
| POST | `/api/saved-schemes` | Yes | Save a scheme |
| GET | `/api/saved-schemes` | Yes | List saved schemes |
| DELETE | `/api/saved-schemes/:id` | Yes | Remove a saved scheme |

### Python AI Service — base `/`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Liveness check |
| POST | `/api/chat` | Agentic RAG endpoint (see below) |
| POST | `/api/eligibility/check` | Deterministic rule-based eligibility scoring |
| GET | `/api/schemes` | List all schemes; optional `?category=` filter |
| GET | `/api/schemes/{scheme_id}` | Full detail for a single scheme |

**Sample request/response — `POST /api/chat`**

```json
// Request
{
  "message": "Nenu farmer ni, naaku scheme cheppu",
  "session_id": "abc123"
}

// Response
{
  "answer": "PM Kisan Samman Nidhi meeku vartistundi...",
  "matched_schemes": [
    { "id": "pm-kisan", "name": "PM Kisan Samman Nidhi",
      "match_percent": 90, "benefits": "...", "category": "Farmer" }
  ],
  "language": "te",
  "session_id": "abc123",
  "self_healed": false
}
```

## The Agentic RAG Pipeline

Implemented as a LangGraph `StateGraph` (`app/rag/graph.py`):

1. **detect_and_normalize** — detects the citizen's language (`langdetect`) and translates the question to English
2. **retrieve** — FAISS similarity search over the scheme index (k=4)
3. **grade_documents** — an LLM call judges whether retrieval is actually relevant
4. **rewrite_query** — if retrieval was weak, the query is rewritten and step 2 is retried (max 2 retries)
5. **generate** — the LLM answers using *only* the retrieved context
6. **check_hallucination** — a second LLM call verifies the answer is grounded in the retrieved documents; if not, retrieval is retried (max 2)
7. **translate_back** — the final answer is translated back into the citizen's original language (scheme names are kept in English)

This extra verification adds latency per query but materially reduces the risk of the assistant inventing eligibility rules or benefit amounts.

## Eligibility Scoring

`services/eligibility.py` runs a fast, deterministic scorer against every scheme:

- Base score of **40** for any candidate scheme
- **Hard constraints** (occupation, state) can zero the score immediately
- **Soft constraints** (land holding, annual income) add or subtract points without zeroing the score
- Final score is clamped to **0–100**; results are sorted descending and the top 5 are returned with human-readable reasons

## Known Limitations

- **Applications**, **Documents**, and **Notifications** pages currently render from frontend mock data (`src/data/mockData.js`) — the endpoints referenced in `services/api.js` for these are not yet implemented on the backend.
- The sample scheme dataset (`schemes_sample.json`) is a small starter set, not the full central + state catalogue.
- Only English, Hindi, and Telugu are currently supported.

## Roadmap

- [ ] Real backend endpoints for Applications, Documents, and Notifications
- [ ] Expand the scheme dataset to the full central + state catalogue
- [ ] OTP-based verification and email notifications
- [ ] Voice input/output for the AI Assistant
- [ ] Additional Indian languages
- [ ] Nearby-offices module backed by a real geolocation/maps API
- [ ] Caching for repeated FAISS retrievals / Gemini calls
- [ ] Per-citizen rate limiting on LLM calls
- [ ] Automated integration tests across all three services
- [ ] Dockerize all three services with a shared `docker-compose`
- [ ] Admin analytics dashboard
- [ ] CI/CD + managed cloud deployment

---

*Built with React, Express, MongoDB, FastAPI, LangGraph, FAISS, and Google Gemini.*
