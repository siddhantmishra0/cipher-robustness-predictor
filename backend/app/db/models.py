"""
SQLAlchemy ORM models for experiment logging.
"""

import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from app.db.database import Base


class Experiment(Base):
    """Logs each ciphertext analysis for history and research."""
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    ciphertext_preview = Column(String(200))  # First 200 chars
    ciphertext_length = Column(Integer)
    features = Column(JSON)
    prediction_label = Column(String(20))
    confidence = Column(Float)
    inferred_cipher = Column(String(100))
    attack_difficulty = Column(String(50))


class TrainingRun(Base):
    """Logs model training runs with metrics."""
    __tablename__ = "training_runs"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    accuracy = Column(Float)
    precision_macro = Column(Float)
    recall_macro = Column(Float)
    f1_macro = Column(Float)
    dataset_size = Column(Integer)
    n_estimators = Column(Integer)
    confusion_matrix = Column(JSON)
    class_report = Column(JSON)
