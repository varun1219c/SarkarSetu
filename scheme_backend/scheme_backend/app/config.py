import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    FAISS_INDEX_PATH: str = os.getenv("FAISS_INDEX_PATH", "./faiss_index")
    SCHEMES_DATA_PATH: str = os.getenv("SCHEMES_DATA_PATH", "./app/data/schemes_sample.json")
    EMBEDDING_MODEL: str = "models/gemini-embedding-001"
    LLM_MODEL: str = "gemini-2.5-flash"

    # Free-tier Gemini rate-limit safety valves — lower EMBED_BATCH_SIZE / raise
    # EMBED_DELAY_SECONDS in .env if you still hit 429 errors.
    EMBED_BATCH_SIZE: int = int(os.getenv("EMBED_BATCH_SIZE", "10"))
    EMBED_DELAY_SECONDS: int = int(os.getenv("EMBED_DELAY_SECONDS", "15"))

settings = Settings()
