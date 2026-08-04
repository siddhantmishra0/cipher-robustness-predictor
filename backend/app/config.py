from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    APP_NAME: str = "Cipher Robustness Predictor"
    VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Paths
    DATA_DIR: Path = BASE_DIR / "data"
    MODEL_PATH: Path = BASE_DIR / "data" / "model.pkl"
    SCALER_PATH: Path = BASE_DIR / "data" / "scaler.pkl"
    DATASET_PATH: Path = BASE_DIR / "data" / "dataset.csv"

    # CORS
    CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000", "http://localhost:80"]

    # Database
    DATABASE_URL: str = f"sqlite+aiosqlite:///{BASE_DIR}/data/experiments.db"

    # Model
    N_ESTIMATORS: int = 200
    RANDOM_STATE: int = 42
    TEST_SIZE: float = 0.2

    # Dataset generation
    SAMPLES_PER_CLASS: int = 1000

    model_config = {"env_file": ".env"}


settings = Settings()
