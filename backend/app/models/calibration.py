from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from app.core.database import Base

class CalibrationRecordModel(Base):
    __tablename__ = "calibration_records"

    id = Column(Integer, primary_key=True, index=True)
    reference_type = Column(String(32), nullable=False)
    r_offset = Column(Float, default=0.0)
    g_offset = Column(Float, default=0.0)
    b_offset = Column(Float, default=0.0)
    ambient_lux = Column(Float, default=0.0)
    is_valid = Column(Boolean, default=True)
    notes = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False)
