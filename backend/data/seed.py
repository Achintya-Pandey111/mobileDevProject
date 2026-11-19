import json
import os
import sys
from datetime import datetime
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import SessionLocal, init_db
from app.models.sample import Sample
from app.models.test_result import TestResult
from app.models.device import DeviceModel

def seed_database():
    print("🌱 Initializing SQLite database schema...")
    init_db()
    db = SessionLocal()

    try:
        # Check if already seeded
        existing = db.query(Sample).count()
        if existing > 0:
            print(f"Database already contains {existing} samples. Skipping seed.")
            return

        json_path = Path(__file__).parent / "seed_samples.json"
        with open(json_path, "r") as f:
            data = json.load(f)

        for item in data:
            s = Sample(
                sample_id=item["sample_id"],
                milk_type=item["milk_type"],
                temperature=item["temperature"],
                source=item.get("source"),
                notes=item.get("notes"),
                created_at=datetime.fromisoformat(item["created_at"]),
            )
            db.add(s)

            tr = TestResult(
                sample_id=item["sample_id"],
                risk_category=item["risk_category"],
                confidence_score=item["confidence_score"],
                red=item["red"],
                green=item["green"],
                blue=item["blue"],
                hue=item["hue"],
                saturation=item["saturation"],
                value=item["value"],
                blue_red_ratio=item["blue_red_ratio"],
                blue_green_ratio=item["blue_green_ratio"],
                decolorization_index=item["decolorization_index"],
                is_calibrated=item["is_calibrated"],
            )
            db.add(tr)

        # Register default simulated device
        dev = DeviceModel(
            device_id="ESP32-MG-SIM-01",
            name="MilkGuard Optical Chamber (Simulated)",
            ip_address="192.168.1.105",
            is_connected=True,
            is_simulated=True,
            firmware_version="v1.2.0-esp32-idf",
        )
        db.add(dev)

        db.commit()
        print(f"✅ Successfully seeded {len(data)} sample records into SQLite!")
    except Exception as e:
        db.rollback()
        print(f"❌ Seeding error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
