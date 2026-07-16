from typing import TypedDict, List, Optional
from langchain_core.documents import Document


class GraphState(TypedDict):
    question: str                  # original user question (possibly translated to English)
    original_language: str          # detected language code: en/hi/te
    documents: List[Document]       # retrieved scheme documents
    generation: str                 # final generated answer
    retries: int                    # self-heal retry counter
    hallucination_ok: bool          # whether generation passed grounding check
    grade_ok: bool                  # whether retrieved docs were relevant enough
    rewritten: bool                 # whether query rewrite was triggered
