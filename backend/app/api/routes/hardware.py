from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.device import DeviceModel
from app.models.sensor import SensorReadingModel

router = APIRouter()

class SensorReadingInput(BaseModel):
    device_id: str = Field(default="ESP32-MG-SIM-01")
    temperature: float = Field(default=37.0)
    red: float = Field(default=85.0)
    green: float = Field(default=140.0)
    blue: float = Field(default=220.0)
    clear: float = Field(default=450.0)
    lux: float = Field(default=125.0)

class DeviceOutput(BaseModel):
    deviceId: str
    name: str
    ipAddress: str
    isConnected: bool
    isSimulated: bool
    firmwareVersion: str
    lastSeen: Optional[str] = None

@router.get("/devices", response_model=List[DeviceOutput])
def get_devices(db: Session = Depends(get_db)):
    devices = db.query(DeviceModel).all()
    if not devices:
        # Default device
        return [
            DeviceOutput(
                deviceId="ESP32-MG-SIM-01",
                name="MilkGuard Optical Chamber (Simulated)",
                ipAddress="192.168.1.105",
                isConnected=True,
                isSimulated=True,
                firmwareVersion="v1.2.0-esp32-idf",
                lastSeen=datetime.utcnow().isoformat(),
            )
        ]
    return [
        DeviceOutput(
            deviceId=d.device_id,
            name=d.name,
            ipAddress=d.ip_address,
            isConnected=d.is_connected,
            isSimulated=d.is_simulated,
            firmwareVersion=d.firmware_version,
            lastSeen=d.last_seen.isoformat() if d.last_seen else None,
        )
        for d in devices
    ]

@router.post("/sensor-readings")
def post_sensor_reading(payload: SensorReadingInput, db: Session = Depends(get_db)):
    reading = SensorReadingModel(
        device_id=payload.device_id,
        temperature=payload.temperature,
        red=payload.red,
        green=payload.green,
        blue=payload.blue,
        clear=payload.clear,
        lux=payload.lux,
    )
    db.add(reading)

    # Update or insert device heartbeat
    dev = db.query(DeviceModel).filter(DeviceModel.device_id == payload.device_id).first()
    if dev:
        dev.is_connected = True
        dev.last_seen = datetime.utcnow()
    else:
        dev = DeviceModel(
            device_id=payload.device_id,
            name="MilkGuard Remote Sensor",
            ip_address="192.168.1.100",
            is_connected=True,
            is_simulated="SIM" in payload.device_id,
        )
        db.add(dev)

    db.commit()
    return {"success": True, "message": "Telemetry reading ingested successfully"}

@router.get("/sensor-readings/latest")
def get_latest_reading(device_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(SensorReadingModel)
    if device_id:
        query = query.filter(SensorReadingModel.device_id == device_id)
    latest = query.order_by(SensorReadingModel.id.desc()).first()

    if not latest:
        return {
            "device_id": "ESP32-MG-SIM-01",
            "temperature": 37.0,
            "red": 85.0,
            "green": 140.0,
            "blue": 220.0,
            "clear": 450.0,
            "lux": 125.0,
            "timestamp": datetime.utcnow().isoformat(),
        }

    return {
        "device_id": latest.device_id,
        "temperature": latest.temperature,
        "red": latest.red,
        "green": latest.green,
        "blue": latest.blue,
        "clear": latest.clear,
        "lux": latest.lux,
        "timestamp": latest.timestamp.isoformat(),
    }
