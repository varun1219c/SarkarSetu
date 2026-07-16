from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    ChatRequest, ChatResponse, SchemeMatch,
    EligibilityRequest, EligibilityResponse, EligibilityResult,
)
from app.rag.graph import run_query
from app.services.eligibility import get_top_matches
import json
from app.config import settings

app = FastAPI(title="Sahayak AI - Government Scheme Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # React
        "http://localhost:5000",  # Express
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    """
    Agentic RAG endpoint: detects language, retrieves relevant schemes,
    grades relevance, rewrites query if needed, generates a grounded answer,
    checks for hallucination, self-heals if needed, and translates back.
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="message cannot be empty")

    try:
        result = run_query(request.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG pipeline error: {str(e)}")

    with open(settings.SCHEMES_DATA_PATH, "r", encoding="utf-8") as f:
        all_schemes = {s["id"]: s for s in json.load(f)}

    matched = []
    for sid in result["matched_scheme_ids"]:
        if sid in all_schemes:
            s = all_schemes[sid]
            matched.append(SchemeMatch(
                id=s["id"], name=s["name"], match_percent=90,
                benefits=s["benefits"], category=s["category"],
            ))

    return ChatResponse(
        answer=result["answer"],
        matched_schemes=matched,
        language=result["language"],
        session_id=request.session_id,
        self_healed=result["self_healed"],
    )


@app.post("/api/eligibility/check", response_model=EligibilityResponse)
def check_eligibility(request: EligibilityRequest):
    """
    Deterministic rule-based eligibility scoring across all schemes.
    Fast path, separate from the LLM/RAG pipeline (used for the
    'Eligibility Summary' ring + Top Matches on the dashboard).
    """
    profile = request.model_dump()
    matches = get_top_matches(profile)
    return EligibilityResponse(
        overall_top_matches=[EligibilityResult(**m) for m in matches]
    )


@app.get("/api/schemes")
def list_schemes(category: str = None):
    with open(settings.SCHEMES_DATA_PATH, "r", encoding="utf-8") as f:
        schemes = json.load(f)
    if category:
        schemes = [s for s in schemes if s["category"].lower() == category.lower()]
    return schemes


@app.get("/api/schemes/{scheme_id}")
def get_scheme(scheme_id: str):
    with open(settings.SCHEMES_DATA_PATH, "r", encoding="utf-8") as f:
        schemes = json.load(f)
    for s in schemes:
        if s["id"] == scheme_id:
            return s
    raise HTTPException(status_code=404, detail="Scheme not found")
