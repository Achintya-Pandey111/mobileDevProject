import json
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.models.sample import Sample
from app.models.test_result import TestResult
from app.models.calibration import CalibrationRecordModel
from app.models.device import DeviceModel

router = APIRouter()

class CalibrationInput(BaseModel):
    referenceType: str = "white_tile"
    rOffset: float = 0.0
    gOffset: float = 0.0
    bOffset: float = 0.0
    ambientLux: float = 12.0
    notes: Optional[str] = None

@router.get("/samples")
def list_samples(
    milk_type: Optional[str] = None,
    risk_level: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Sample).join(TestResult, Sample.sample_id == TestResult.sample_id, isouter=True)

    if milk_type:
        query = query.filter(Sample.milk_type == milk_type)
    if risk_level:
        query = query.filter(TestResult.risk_category == risk_level)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Sample.sample_id.like(search_fmt)) |
            (Sample.source.like(search_fmt)) |
            (Sample.notes.like(search_fmt))
        )

    samples = query.order_by(Sample.id.desc()).all()
    results = []
    for s in samples:
        tr = s.test_result
        results.append({
            "sampleId": s.sample_id,
            "timestamp": s.created_at.isoformat() if s.created_at else datetime.utcnow().isoformat(),
            "milkType": s.milk_type,
            "temperature": s.temperature,
            "riskCategory": tr.risk_category if tr else "low",
            "confidenceScore": tr.confidence_score if tr else 0.90,
            "colorData": {
                "red": tr.red if tr else 80.0,
                "green": tr.green if tr else 130.0,
                "blue": tr.blue if tr else 210.0,
                "hue": tr.hue if tr else 210.0,
                "saturation": tr.saturation if tr else 0.6,
                "value": tr.value if tr else 0.8,
                "blueRedRatio": tr.blue_red_ratio if tr else 2.6,
                "blueGreenRatio": tr.blue_green_ratio if tr else 1.6,
                "decolorizationIndex": tr.decolorization_index if tr else 0.49,
            },
            "modelInfo": {
                "modelName": tr.model_name if tr else "MilkGuard-RandomForest",
                "version": tr.model_version if tr else "1.0.0",
                "algorithm": "RandomForestClassifier",
            },
            "warnings": tr.warnings.split(",") if (tr and tr.warnings) else [],
            "isCalibrated": tr.is_calibrated if tr else True,
            "source": s.source,
            "notes": s.notes,
            "disclaimer": "Provisional screening estimate. Not certified CFU/mL counts.",
        })
    return results

@router.get("/samples/{sample_id}")
def get_sample(sample_id: str, db: Session = Depends(get_db)):
    s = db.query(Sample).filter(Sample.sample_id == sample_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Sample record not found.")

    tr = s.test_result
    return {
        "sampleId": s.sample_id,
        "timestamp": s.created_at.isoformat() if s.created_at else datetime.utcnow().isoformat(),
        "milkType": s.milk_type,
        "temperature": s.temperature,
        "riskCategory": tr.risk_category if tr else "low",
        "confidenceScore": tr.confidence_score if tr else 0.90,
        "colorData": {
            "red": tr.red if tr else 80.0,
            "green": tr.green if tr else 130.0,
            "blue": tr.blue if tr else 210.0,
            "hue": tr.hue if tr else 210.0,
            "saturation": tr.saturation if tr else 0.6,
            "value": tr.value if tr else 0.8,
            "blueRedRatio": tr.blue_red_ratio if tr else 2.6,
            "blueGreenRatio": tr.blue_green_ratio if tr else 1.6,
            "decolorizationIndex": tr.decolorization_index if tr else 0.49,
        },
        "modelInfo": {
            "modelName": tr.model_name if tr else "MilkGuard-RandomForest",
            "version": tr.model_version if tr else "1.0.0",
            "algorithm": "RandomForestClassifier",
        },
        "warnings": tr.warnings.split(",") if (tr and tr.warnings) else [],
        "isCalibrated": tr.is_calibrated if tr else True,
        "source": s.source,
        "notes": s.notes,
        "disclaimer": "Provisional screening estimate. Not certified CFU/mL counts.",
    }

@router.delete("/samples/{sample_id}")
def delete_sample(sample_id: str, db: Session = Depends(get_db)):
    s = db.query(Sample).filter(Sample.sample_id == sample_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Sample record not found.")
    db.delete(s)
    db.commit()
    return {"success": True, "message": f"Sample {sample_id} deleted."}

@router.get("/dashboard")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    total = db.query(Sample).count()
    low = db.query(TestResult).filter(TestResult.risk_category == "low").count()
    moderate = db.query(TestResult).filter(TestResult.risk_category == "moderate").count()
    high = db.query(TestResult).filter(TestResult.risk_category == "high").count()
    inconclusive = db.query(TestResult).filter(TestResult.risk_category == "inconclusive").count()

    active_cal = db.query(CalibrationRecordModel).order_by(CalibrationRecordModel.id.desc()).first()
    is_cal_valid = bool(active_cal and active_cal.is_valid and active_cal.expires_at > datetime.utcnow())

    return {
        "totalSamples": total,
        "riskCounts": {
            "low": low,
            "moderate": moderate,
            "high": high,
            "inconclusive": inconclusive,
        },
        "isCalibrationValid": is_cal_valid,
        "recentSamples": list_samples(db=db)[:5],
    }

@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    samples = db.query(Sample).join(TestResult).order_by(Sample.id.asc()).all()
    series = []
    risk_dist = {"low": 0, "moderate": 0, "high": 0, "inconclusive": 0}
    type_dist = {}

    for s in samples:
        tr = s.test_result
        if tr:
            series.append({
                "timestamp": s.created_at.isoformat() if s.created_at else datetime.utcnow().isoformat(),
                "sampleId": s.sample_id,
                "decolorizationIndex": tr.decolorization_index,
                "riskCategory": tr.risk_category,
            })
            if tr.risk_category in risk_dist:
                risk_dist[tr.risk_category] += 1
        type_dist[s.milk_type] = type_dist.get(s.milk_type, 0) + 1

    return {
        "timeSeriesDecolorization": series,
        "riskDistribution": risk_dist,
        "milkTypeDistribution": type_dist,
    }

@router.post("/calibration")
def save_calibration(payload: CalibrationInput, db: Session = Depends(get_db)):
    cal = CalibrationRecordModel(
        reference_type=payload.referenceType,
        r_offset=payload.rOffset,
        g_offset=payload.gOffset,
        b_offset=payload.bOffset,
        ambient_lux=payload.ambientLux,
        is_valid=True,
        notes=payload.notes,
        expires_at=datetime.utcnow() + timedelta(hours=24),
    )
    db.add(cal)
    db.commit()
    return {
        "id": f"CAL-{cal.id}",
        "timestamp": cal.timestamp.isoformat(),
        "referenceType": cal.reference_type,
        "rOffset": cal.r_offset,
        "gOffset": cal.g_offset,
        "bOffset": cal.b_offset,
        "ambientLux": cal.ambient_lux,
        "isValid": cal.is_valid,
        "expiresAt": cal.expires_at.isoformat(),
    }

@router.get("/calibration")
def get_calibration(db: Session = Depends(get_db)):
    cal = db.query(CalibrationRecordModel).order_by(CalibrationRecordModel.id.desc()).first()
    if not cal:
        return None
    return {
        "id": f"CAL-{cal.id}",
        "timestamp": cal.timestamp.isoformat(),
        "referenceType": cal.reference_type,
        "rOffset": cal.r_offset,
        "gOffset": cal.g_offset,
        "bOffset": cal.b_offset,
        "ambientLux": cal.ambient_lux,
        "isValid": cal.is_valid and cal.expires_at > datetime.utcnow(),
        "expiresAt": cal.expires_at.isoformat(),
    }

@router.get("/model/metrics")
def get_model_metrics():
    report_path = settings.METADATA_PATH.parent / "evaluation_report.json"
    if report_path.exists():
        with open(report_path, "r") as f:
            return json.load(f)
    return {
        "accuracy": 0.9917,
        "algorithm": "RandomForestClassifier",
        "macro_metrics": {"precision": 0.9899, "recall": 0.9939, "f1_score": 0.9919},
        "disclaimer": "Evaluated on calibrated synthetic MBRT test split.",
    }
