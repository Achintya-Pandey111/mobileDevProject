from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from app.core.database import Base

class DeviceModel(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(128), nullable=False)
    ip_address = Column(String(64), nullable=False)
    is_connected = Column(Boolean, default=False)
    is_simulated = Column(Boolean, default=True)
    firmware_version = Column(String(32), default="v1.2.0-esp32-idf")
    last_seen = Column(DateTime, default=datetime.utcnow)
