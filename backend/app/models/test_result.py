from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, index=True)
    sample_id = Column(String(64), ForeignKey("samples.sample_id"), unique=True, nullable=False)
    risk_category = Column(String(32), nullable=False)  # low, moderate, high, inconclusive
    confidence_score = Column(Float, nullable=False)
    
    # Colorimetric features
    red = Column(Float, nullable=False)
    green = Column(Float, nullable=False)
    blue = Column(Float, nullable=False)
    hue = Column(Float, nullable=False)
    saturation = Column(Float, nullable=False)
    value = Column(Float, nullable=False)
    blue_red_ratio = Column(Float, nullable=False)
    blue_green_ratio = Column(Float, nullable=False)
    decolorization_index = Column(Float, nullable=False)
    
    # Model & Instrument metadata
    model_name = Column(String(64), default="MilkGuard-RandomForest-v1")
    model_version = Column(String(16), default="1.0.0")
    is_calibrated = Column(Boolean, default=False)
    warnings = Column(Text, nullable=True)  # JSON-encoded array or comma-separated string
    created_at = Column(DateTime, default=datetime.utcnow)

    sample = relationship("Sample", back_populates="test_result")
