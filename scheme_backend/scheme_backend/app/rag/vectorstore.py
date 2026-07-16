import hashlib
import json
import os
import time
from langchain_core.documents import Document
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS
from app.config import settings

# Free-tier Gemini embedding limits are strict (often ~100 requests/min, sometimes
# lower). Batch size / delay defaults live in app.config (overridable via .env);
# only retry knobs are fixed constants here.
MAX_RETRIES = 5
INITIAL_BACKOFF = 20     # seconds, doubles on each retry


def _content_hash(text: str) -> str:
    return hashlib.md5(text.encode("utf-8")).hexdigest()


def _scheme_to_document(scheme: dict) -> Document:
    """Flatten a scheme JSON record into a retrievable text chunk."""
    text = f"""Scheme Name: {scheme['name']}
Category: {scheme['category']}
Level: {scheme['level']}
Tags: {', '.join(scheme.get('tags', []))}
Description: {scheme['description']}
Benefits: {scheme['benefits']}
Documents Required: {', '.join(scheme.get('documents_required', []))}
How to Apply: {' -> '.join(scheme.get('how_to_apply', []))}
Official Website: {scheme.get('official_website', '')}
Ministry: {scheme.get('ministry', '')}
"""
    return Document(
        page_content=text,
        metadata={
            "id": scheme["id"],
            "name": scheme["name"],
            "category": scheme["category"],
            "level": scheme["level"],
            "content_hash": _content_hash(text),
        },
    )


def _existing_hashes_and_docstore_ids(vectorstore: FAISS) -> dict:
    """
    Returns {scheme_id: {"hash": content_hash, "docstore_id": docstore_id}}
    for every scheme currently in the index. Used to figure out which
    schemes are new, changed, or already up to date.
    """
    result = {}
    if vectorstore is None:
        return result
    for docstore_id, doc in vectorstore.docstore._dict.items():
        scheme_id = doc.metadata.get("id")
        if scheme_id:
            result[scheme_id] = {
                "hash": doc.metadata.get("content_hash"),
                "docstore_id": docstore_id,
            }
    return result


def _try_load_existing(index_path: str, embeddings) -> FAISS:
    if not os.path.exists(index_path):
        return None
    try:
        return FAISS.load_local(index_path, embeddings, allow_dangerous_deserialization=True)
    except Exception as e:
        print(f"Could not load existing index ({e}), will rebuild from scratch.")
        return None


def _add_batch_with_retry(vectorstore, embeddings, batch: list[Document]) -> FAISS:
    """Embed one batch, retrying with exponential backoff on rate-limit errors."""
    backoff = INITIAL_BACKOFF
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            if vectorstore is None:
                return FAISS.from_documents(batch, embeddings)
            vectorstore.add_documents(batch)
            return vectorstore
        except Exception as e:
            is_last_attempt = attempt == MAX_RETRIES
            print(f"  Batch failed (attempt {attempt}/{MAX_RETRIES}): {e}")
            if is_last_attempt:
                raise
            print(f"  Waiting {backoff}s before retry (likely rate limit)...")
            time.sleep(backoff)
            backoff *= 2  # exponential backoff
    return vectorstore


def build_index(data_path: str = None, index_path: str = None,
                 batch_size: int = None,
                 delay_seconds: int = None,
                 force_rebuild: bool = False) -> FAISS:
    """
    Build/update a FAISS index from the schemes JSON file, embedding in small
    batches with delays between them to stay under free-tier Gemini rate limits.

    Incremental by default: schemes already in the index with an unchanged
    content hash are SKIPPED (no re-embedding, no API call). Only new schemes
    or schemes whose text changed since the last build get embedded. Pass
    force_rebuild=True to ignore the existing index and re-embed everything.

    The index is saved to disk after EVERY batch, so if you hit a quota wall
    partway through, you can lower batch_size / raise delay_seconds and
    re-run — already-embedded schemes won't be redone.
    """
    data_path = data_path or settings.SCHEMES_DATA_PATH
    index_path = index_path or settings.FAISS_INDEX_PATH
    batch_size = batch_size or settings.EMBED_BATCH_SIZE
    delay_seconds = delay_seconds if delay_seconds is not None else settings.EMBED_DELAY_SECONDS

    with open(data_path, "r", encoding="utf-8") as f:
        schemes = json.load(f)

    all_documents = [_scheme_to_document(s) for s in schemes]
    embeddings = GoogleGenerativeAIEmbeddings(model=settings.EMBEDDING_MODEL)

    vectorstore = None if force_rebuild else _try_load_existing(index_path, embeddings)
    existing = _existing_hashes_and_docstore_ids(vectorstore)

    # Drop stale copies of any scheme whose content changed, so we don't end
    # up with duplicate/outdated vectors for the same scheme id.
    changed_docstore_ids = [
        existing[doc.metadata["id"]]["docstore_id"]
        for doc in all_documents
        if doc.metadata["id"] in existing
        and existing[doc.metadata["id"]]["hash"] != doc.metadata["content_hash"]
    ]
    if changed_docstore_ids and vectorstore is not None:
        vectorstore.delete(ids=changed_docstore_ids)

    to_embed = [
        doc for doc in all_documents
        if doc.metadata["id"] not in existing
        or existing[doc.metadata["id"]]["hash"] != doc.metadata["content_hash"]
    ]
    skipped = len(all_documents) - len(to_embed)

    if not to_embed:
        print(f"Nothing to embed — all {len(all_documents)} schemes already up to date.")
        if vectorstore is not None:
            vectorstore.save_local(index_path)
        return vectorstore

    print(f"{skipped} scheme(s) already up to date (skipped), "
          f"{len(to_embed)} scheme(s) to embed (new or changed).")

    total = len(to_embed)
    num_batches = (total + batch_size - 1) // batch_size

    for i in range(0, total, batch_size):
        batch = to_embed[i:i + batch_size]
        batch_num = i // batch_size + 1
        print(f"Embedding batch {batch_num}/{num_batches} ({len(batch)} schemes)...")

        vectorstore = _add_batch_with_retry(vectorstore, embeddings, batch)
        vectorstore.save_local(index_path)  # checkpoint after every batch

        if batch_num < num_batches:
            time.sleep(delay_seconds)

    print(f"Index up to date: {len(all_documents)} total schemes at {index_path}")
    return vectorstore


def load_index(index_path: str = None) -> FAISS:
    index_path = index_path or settings.FAISS_INDEX_PATH
    embeddings = GoogleGenerativeAIEmbeddings(model=settings.EMBEDDING_MODEL)

    if not os.path.exists(index_path):
        print(f"No index found at {index_path}, building one now...")
        return build_index(index_path=index_path)

    return FAISS.load_local(index_path, embeddings, allow_dangerous_deserialization=True)


def get_retriever(k: int = 4):
    vectorstore = load_index()
    return vectorstore.as_retriever(search_kwargs={"k": k})
