from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = "default"
    language: Optional[str] = None  # "en", "hi", "te" - auto-detected if not passed


class SchemeMatch(BaseModel):
    id: str
    name: str
    match_percent: int
    benefits: str
    category: str


class ChatResponse(BaseModel):
    answer: str
    matched_schemes: List[SchemeMatch] = []
    language: str
    session_id: str
    self_healed: bool = False  # True if hallucination check triggered a retry


class EligibilityRequest(BaseModel):
    occupation: str
    state: Optional[str] = None
    land_holding_acres: Optional[float] = None
    annual_income: Optional[float] = None
    age: Optional[int] = None


class EligibilityResult(BaseModel):
    scheme_id: str
    scheme_name: str
    match_percent: int
    reasons: List[str]


class EligibilityResponse(BaseModel):
    overall_top_matches: List[EligibilityResult]
