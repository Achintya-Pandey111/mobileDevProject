import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.sample import Sample
from app.models.test_result import TestResult
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse, ColorDataSchema, ModelInfoSchema
from app.services.cv_service import cv_service
from app.services.ml_service import ml_service

router = APIRouter()

STANDARD_DISCLAIMER = (
    "EXPERIMENTAL ESTIMATE ONLY. This classification is a preliminary optical screening result "
    "based on rapid methylene blue reduction kinetics. It does NOT constitute a certified bacterial "
    "count (CFU/mL), official regulatory compliance certification, or food safety guarantee."
)

@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_sample(payload: AnalyzeRequest, db: Session = Depends(get_db)):
    sample_id = payload.sampleId or f"MG-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"

    # Calculate color metrics
    r, g, b = payload.red, payload.green, payload.blue
    total = r + g + b + 1e-4
    blue_ratio = b / total
    di = max(0.0, min(1.0, 1.0 - blue_ratio))
    br_ratio = b / (r + 1e-4)
    bg_ratio = b / (g + 1e-4)

    # Estimate hue, saturation, value if not provided
    r_norm, g_norm, b_norm = r / 255.0, g / 255.0, b / 255.0
    c_max, c_min = max(r_norm, g_norm, b_norm), min(r_norm, g_norm, b_norm)
    delta = c_max - c_min
    if delta == 0:
        hue = 0.0
    elif c_max == r_norm:
        hue = (60 * ((g_norm - b_norm) / delta) + 360) % 360
    elif c_max == g_norm:
        hue = (60 * ((b_norm - r_norm) / delta) + 120) % 360
    else:
        hue = (60 * ((r_norm - g_norm) / delta) + 240) % 360
    sat = 0.0 if c_max == 0 else (delta / c_max)
    val = c_max

    features = {
        "red": r,
        "green": g,
        "blue": b,
        "hue": payload.hue if payload.hue is not None else hue,
        "saturation": payload.saturation if payload.saturation is not None else sat,
        "value": payload.value if payload.value is not None else val,
        "temperature": payload.temperature,
        "milk_type": payload.milkType,
    }

    risk_category, confidence = ml_service.predict(features)

    warnings = []
    if payload.temperature < 35.0 or payload.temperature > 39.0:
        warnings.append(f"Incubation temperature {payload.temperature}°C deviates from standard 37°C MBRT.")

    # Save to SQLite
    existing = db.query(Sample).filter(Sample.sample_id == sample_id).first()
    if not existing:
        sample_record = Sample(
            sample_id=sample_id,
            milk_type=payload.milkType,
            temperature=payload.temperature,
            source=payload.source,
            notes=payload.notes,
        )
        db.add(sample_record)
        db.flush()

        test_result = TestResult(
            sample_id=sample_id,
            risk_category=risk_category,
            confidence_score=confidence,
            red=r,
            green=g,
            blue=b,
            hue=round(hue, 1),
            saturation=round(sat, 3),
            value=round(val, 3),
            blue_red_ratio=round(br_ratio, 3),
            blue_green_ratio=round(bg_ratio, 3),
            decolorization_index=round(di, 3),
            is_calibrated=True,
            warnings=",".join(warnings),
        )
        db.add(test_result)
        db.commit()

    return AnalyzeResponse(
        sampleId=sample_id,
        timestamp=datetime.utcnow().isoformat(),
        milkType=payload.milkType,
        temperature=payload.temperature,
        riskCategory=risk_category,
        confidenceScore=confidence,
        colorData=ColorDataSchema(
            red=round(r, 1),
            green=round(g, 1),
            blue=round(b, 1),
            hue=round(hue, 1),
            saturation=round(sat, 3),
            value=round(val, 3),
            blueRedRatio=round(br_ratio, 3),
            blueGreenRatio=round(bg_ratio, 3),
            decolorizationIndex=round(di, 3),
        ),
        modelInfo=ModelInfoSchema(
            modelName="MilkGuard-RandomForest",
            version="1.0.0",
            algorithm="RandomForestClassifier",
        ),
        warnings=warnings,
        isCalibrated=True,
        source=payload.source,
        notes=payload.notes,
        disclaimer=STANDARD_DISCLAIMER,
    )

@router.post("/analyze-image", response_model=AnalyzeResponse)
async def analyze_image(
    image: UploadFile = File(...),
    metadata: str = Form(...),
    db: Session = Depends(get_db),
):
    try:
        meta_dict = json.loads(metadata)
    except Exception:
        meta_dict = {}

    sample_id = meta_dict.get("sampleId") or f"MG-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
    milk_type = meta_dict.get("milkType", "raw_cow")
    temperature = float(meta_dict.get("temperature", 37.0))
    source = meta_dict.get("source")
    notes = meta_dict.get("notes")

    # Read image bytes and run OpenCV pipeline
    image_bytes = await image.read()
    try:
        cv_img = cv_service.decode_image(image_bytes)
        roi, bbox = cv_service.extract_sample_roi(cv_img)
        preprocessed = cv_service.preprocess_image(roi)
        is_valid_quality, quality_warnings = cv_service.check_quality(preprocessed)
        colorimetry = cv_service.extract_full_colorimetry(preprocessed)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image processing error: {str(e)}")

    features = {
        "red": colorimetry["red"],
        "green": colorimetry["green"],
        "blue": colorimetry["blue"],
        "hue": colorimetry["hue"],
        "saturation": colorimetry["saturation"],
        "value": colorimetry["value"],
        "temperature": temperature,
        "milk_type": milk_type,
    }

    risk_category, confidence = ml_service.predict(features)
    if not is_valid_quality:
        risk_category = "inconclusive"

    warnings = quality_warnings
    if temperature < 35.0 or temperature > 39.0:
        warnings.append(f"Temperature {temperature}°C deviates from standard 37°C.")

    # Save record to database
    existing = db.query(Sample).filter(Sample.sample_id == sample_id).first()
    if not existing:
        sample_record = Sample(
            sample_id=sample_id,
            milk_type=milk_type,
            temperature=temperature,
            source=source,
            notes=notes,
        )
        db.add(sample_record)
        db.flush()

        test_result = TestResult(
            sample_id=sample_id,
            risk_category=risk_category,
            confidence_score=confidence,
            red=colorimetry["red"],
            green=colorimetry["green"],
            blue=colorimetry["blue"],
            hue=colorimetry["hue"],
            saturation=colorimetry["saturation"],
            value=colorimetry["value"],
            blue_red_ratio=colorimetry["blue_red_ratio"],
            blue_green_ratio=colorimetry["blue_green_ratio"],
            decolorization_index=colorimetry["decolorization_index"],
            is_calibrated=True,
            warnings=",".join(warnings),
        )
        db.add(test_result)
        db.commit()

    return AnalyzeResponse(
        sampleId=sample_id,
        timestamp=datetime.utcnow().isoformat(),
        milkType=milk_type,
        temperature=temperature,
        riskCategory=risk_category,
        confidenceScore=confidence,
        colorData=ColorDataSchema(
            red=colorimetry["red"],
            green=colorimetry["green"],
            blue=colorimetry["blue"],
            hue=colorimetry["hue"],
            saturation=colorimetry["saturation"],
            value=colorimetry["value"],
            blueRedRatio=colorimetry["blue_red_ratio"],
            blueGreenRatio=colorimetry["blue_green_ratio"],
            decolorizationIndex=colorimetry["decolorization_index"],
        ),
        modelInfo=ModelInfoSchema(
            modelName="MilkGuard-RandomForest",
            version="1.0.0",
            algorithm="RandomForestClassifier",
        ),
        warnings=warnings,
        isCalibrated=True,
        source=source,
        notes=notes,
        disclaimer=STANDARD_DISCLAIMER,
    )
