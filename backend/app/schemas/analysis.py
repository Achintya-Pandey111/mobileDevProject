from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class AnalyzeRequest(BaseModel):
    sampleId: Optional[str] = None
    milkType: str = Field(default="raw_cow", description="Milk category")
    temperature: float = Field(default=37.0, ge=0.0, le=60.0)
    red: float = Field(default=80.0, ge=0.0, le=255.0)
    green: float = Field(default=130.0, ge=0.0, le=255.0)
    blue: float = Field(default=210.0, ge=0.0, le=255.0)
    hue: Optional[float] = None
    saturation: Optional[float] = None
    value: Optional[float] = None
    source: Optional[str] = None
    notes: Optional[str] = None

class ColorDataSchema(BaseModel):
    red: float
    green: float
    blue: float
    hue: float
    saturation: float
    value: float
    blueRedRatio: float
    blueGreenRatio: float
    decolorizationIndex: float

class ModelInfoSchema(BaseModel):
    modelName: str
    version: str
    algorithm: str

class AnalyzeResponse(BaseModel):
    sampleId: str
    timestamp: str
    milkType: str
    temperature: float
    riskCategory: str
    confidenceScore: float
    colorData: ColorDataSchema
    modelInfo: ModelInfoSchema
    warnings: List[str]
    isCalibrated: bool
    source: Optional[str] = None
    notes: Optional[str] = None
    disclaimer: str
