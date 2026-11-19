from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime
from app.core.database import Base

class SensorReadingModel(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(64), index=True, nullable=False)
    temperature = Column(Float, nullable=False)
    red = Column(Float, nullable=False)
    green = Column(Float, nullable=False)
    blue = Column(Float, nullable=False)
    clear = Column(Float, nullable=False)
    lux = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
