from langgraph.graph import StateGraph, END
from app.rag.state import GraphState
from app.rag.nodes import (
    detect_and_normalize,
    retrieve,
    grade_documents,
    rewrite_query,
    generate,
    check_hallucination,
    translate_back,
)

MAX_RETRIES = 2


def decide_after_grade(state: GraphState) -> str:
    if state["grade_ok"]:
        return "generate"
    if state["retries"] >= MAX_RETRIES:
        return "generate"  # give up gracefully, answer with whatever we have
    return "rewrite_query"


def decide_after_hallucination_check(state: GraphState) -> str:
    if state["hallucination_ok"]:
        return "translate_back"
    if state["retries"] >= MAX_RETRIES:
        return "translate_back"  # avoid infinite loop, return best-effort answer
    return "retry_retrieve"


def bump_retries(state: GraphState) -> GraphState:
    return {**state, "retries": state["retries"] + 1}


def build_graph():
    workflow = StateGraph(GraphState)

    workflow.add_node("detect_and_normalize", detect_and_normalize)
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("grade_documents", grade_documents)
    workflow.add_node("rewrite_query", rewrite_query)
    workflow.add_node("generate", generate)
    workflow.add_node("check_hallucination", check_hallucination)
    workflow.add_node("bump_retries", bump_retries)
    workflow.add_node("translate_back", translate_back)

    workflow.set_entry_point("detect_and_normalize")
    workflow.add_edge("detect_and_normalize", "retrieve")
    workflow.add_edge("retrieve", "grade_documents")

    workflow.add_conditional_edges(
        "grade_documents",
        decide_after_grade,
        {"generate": "generate", "rewrite_query": "rewrite_query"},
    )
    workflow.add_edge("rewrite_query", "bump_retries")
    workflow.add_edge("bump_retries", "retrieve")

    workflow.add_edge("generate", "check_hallucination")
    workflow.add_conditional_edges(
        "check_hallucination",
        decide_after_hallucination_check,
        {"translate_back": "translate_back", "retry_retrieve": "bump_retries"},
    )

    workflow.add_edge("translate_back", END)

    return workflow.compile()


# Compiled graph, imported by the API layer
scheme_rag_graph = build_graph()


def run_query(question: str) -> dict:
    initial_state: GraphState = {
        "question": question,
        "original_language": "en",
        "documents": [],
        "generation": "",
        "retries": 0,
        "hallucination_ok": False,
        "grade_ok": False,
        "rewritten": False,
    }
    result = scheme_rag_graph.invoke(initial_state)
    return {
        "answer": result["generation"],
        "language": result["original_language"],
        "self_healed": result["retries"] > 0,
        "matched_scheme_ids": [d.metadata["id"] for d in result["documents"]],
    }
