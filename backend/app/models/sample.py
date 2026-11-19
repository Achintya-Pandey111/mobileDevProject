from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, Text, Integer, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Sample(Base):
    __tablename__ = "samples"

    id = Column(Integer, primary_key=True, index=True)
    sample_id = Column(String(64), unique=True, index=True, nullable=False)
    milk_type = Column(String(32), nullable=False)
    temperature = Column(Float, default=37.0)
    source = Column(String(128), nullable=True)
    notes = Column(Text, nullable=True)
    image_path = Column(String(256), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    test_result = relationship("TestResult", back_populates="sample", uselist=False, cascade="all, delete-orphan")
