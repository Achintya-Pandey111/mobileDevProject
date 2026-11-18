import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "MilkGuard Backend API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DESCRIPTION: str = "AI-Powered Rapid Milk Microbial Quality Detection API"
    
    # Server Binding
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))
    
    # SQLite Database URI
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{BASE_DIR / 'milkguard.db'}"
    )
    
    # Model Artifacts Directory
    ML_MODEL_PATH: Path = BASE_DIR.parent / "ml" / "models" / "milkguard_rf_model.joblib"
    SCALER_PATH: Path = BASE_DIR.parent / "ml" / "models" / "feature_scaler.joblib"
    METADATA_PATH: Path = BASE_DIR.parent / "ml" / "models" / "model_metadata.json"
    
    # CORS Origins (Permit all LAN IPs, emulators and localhost)
    CORS_ORIGINS: list = [
        "*",
        "http://localhost:8081",
        "http://localhost:19006",
        "http://10.0.2.2:8000",
        "http://127.0.0.1:8000",
    ]

    class Config:
        case_sensitive = True

settings = Settings()
