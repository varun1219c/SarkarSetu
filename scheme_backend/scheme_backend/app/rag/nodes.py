from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langdetect import detect
from app.rag.state import GraphState
from app.rag.vectorstore import get_retriever
from app.config import settings

llm = ChatGoogleGenerativeAI(model=settings.LLM_MODEL, temperature=0)
retriever = get_retriever()

LANG_MAP = {"en": "English", "hi": "Hindi", "te": "Telugu"}


# ---------- Node 1: Language detect + translate to English for retrieval ----------
def detect_and_normalize(state: GraphState) -> GraphState:
    question = state["question"]
    try:
        lang = detect(question)
        if lang not in LANG_MAP:
            lang = "en"
    except Exception:
        lang = "en"

    normalized_question = question
    if lang != "en":
        prompt = ChatPromptTemplate.from_template(
            "Translate the following {lang_name} text to English. "
            "Only output the translation, nothing else.\n\nText: {text}"
        )
        chain = prompt | llm | StrOutputParser()
        normalized_question = chain.invoke({"lang_name": LANG_MAP[lang], "text": question})

    return {**state, "question": normalized_question, "original_language": lang}


# ---------- Node 2: Retrieve ----------
def retrieve(state: GraphState) -> GraphState:
    docs = retriever.invoke(state["question"])
    return {**state, "documents": docs}


# ---------- Node 3: Grade documents (relevance check) ----------
def grade_documents(state: GraphState) -> GraphState:
    if not state["documents"]:
        return {**state, "grade_ok": False}

    prompt = ChatPromptTemplate.from_template(
        "You are grading whether retrieved documents are relevant to a user question "
        "about Indian government schemes.\n\n"
        "Question: {question}\n\nDocuments:\n{docs}\n\n"
        "Reply with only 'yes' if at least one document is relevant, otherwise 'no'."
    )
    docs_text = "\n---\n".join(d.page_content for d in state["documents"])
    chain = prompt | llm | StrOutputParser()
    result = chain.invoke({"question": state["question"], "docs": docs_text}).strip().lower()

    return {**state, "grade_ok": "yes" in result}


# ---------- Node 4: Rewrite query (if grading failed) ----------
def rewrite_query(state: GraphState) -> GraphState:
    prompt = ChatPromptTemplate.from_template(
        "Rewrite the following question to be clearer and more specific for retrieving "
        "Indian government scheme information. Only output the rewritten question.\n\n"
        "Original question: {question}"
    )
    chain = prompt | llm | StrOutputParser()
    rewritten = chain.invoke({"question": state["question"]})
    return {**state, "question": rewritten, "rewritten": True}


# ---------- Node 5: Generate answer ----------
def generate(state: GraphState) -> GraphState:
    docs_text = "\n---\n".join(d.page_content for d in state["documents"])
    prompt = ChatPromptTemplate.from_template(
        "You are Sahayak AI, a multilingual assistant helping Indian citizens find "
        "government schemes they're eligible for. Answer ONLY using the context below. "
        "If the context doesn't contain the answer, say you don't have that information "
        "and suggest the person check the official scheme website.\n\n"
        "Context:\n{context}\n\nQuestion: {question}\n\nAnswer clearly and concisely:"
    )
    chain = prompt | llm | StrOutputParser()
    answer = chain.invoke({"context": docs_text, "question": state["question"]})
    return {**state, "generation": answer}


# ---------- Node 6: Hallucination check (grounding verification) ----------
def check_hallucination(state: GraphState) -> GraphState:
    docs_text = "\n---\n".join(d.page_content for d in state["documents"])
    prompt = ChatPromptTemplate.from_template(
        "Facts:\n{context}\n\nAnswer to verify:\n{generation}\n\n"
        "Is the answer fully supported by the facts above, with no invented details? "
        "Reply with only 'yes' or 'no'."
    )
    chain = prompt | llm | StrOutputParser()
    result = chain.invoke({"context": docs_text, "generation": state["generation"]}).strip().lower()
    return {**state, "hallucination_ok": "yes" in result}


# ---------- Node 7: Translate final answer back to user's language ----------
def translate_back(state: GraphState) -> GraphState:
    lang = state["original_language"]
    if lang == "en":
        return state

    prompt = ChatPromptTemplate.from_template(
        "Translate the following English text to {lang_name}. "
        "Keep scheme names in English. Only output the translation.\n\nText: {text}"
    )
    chain = prompt | llm | StrOutputParser()
    translated = chain.invoke({"lang_name": LANG_MAP[lang], "text": state["generation"]})
    return {**state, "generation": translated}
