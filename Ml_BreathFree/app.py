
from pathlib import Path
import math

import joblib
import pandas as pd
from flask import Flask, jsonify, request

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "breathfree_gradient_boosting.joblib"

app = Flask(__name__)

FEATURES = [
    "age",
    "sex",
    "height_cm",
    "weight_kg",
    "bmi",
    "pulse_bpm",
    "systolic_bp",
    "diastolic_bp",
    "fev1_ml",
    "fvc_ml",
    "FEV1_FVC",
    "pef_ml_s",
    "total_cholesterol_mg_dl",
    "cigarettes_per_day",
    "smoking_start_age",
    "smoking_duration_years",
    "smoking_Current - every day",
    "smoking_Current - some days",
    "smoking_Not current",
    "smoking_Unknown",
]

MODEL_VERSION = "gradient_boosting_v1"

try:
    model = joblib.load(MODEL_PATH)
    print(f"Loaded model from: {MODEL_PATH}")
except Exception as exc:
    model = None
    app.logger.exception("Could not load ML model: %s", exc)


def impact_category(score):
    if score < 20:
        return "Low Impact"
    if score < 40:
        return "Mild Impact"
    if score < 60:
        return "Moderate Impact"
    if score < 80:
        return "High Impact"
    return "Very High Impact"


@app.get("/health")
def health():
    if model is None:
        return jsonify({
            "status": "error",
            "model_loaded": False,
        }), 500

    return jsonify({
        "status": "ok",
        "model_loaded": True,
        "model": "breathfree_gradient_boosting",
        "modelVersion": MODEL_VERSION,
    })


@app.post("/predict")
def predict():
    if model is None:
        return jsonify({
            "message": "ML model is not loaded."
        }), 503

    payload = request.get_json(silent=True)

    if not isinstance(payload, dict):
        return jsonify({
            "message": "Request body must be a JSON object."
        }), 400

    missing_keys = [
        feature for feature in FEATURES
        if feature not in payload
    ]

    if missing_keys:
        return jsonify({
            "message": "Missing model features.",
            "missing": missing_keys,
        }), 400

    row = {}

    for feature in FEATURES:
        value = payload[feature]

        # JSON null becomes NaN so the saved pipeline's
        # SimpleImputer can handle missing values.
        if value is None:
            row[feature] = float("nan")
            continue

        # Reject booleans and nonnumeric values.
        if isinstance(value, bool):
            return jsonify({
                "message": f"Feature '{feature}' must be numeric or null."
            }), 400

        try:
            number = float(value)
        except (TypeError, ValueError):
            return jsonify({
                "message": f"Feature '{feature}' must be numeric or null."
            }), 400

        if not math.isfinite(number):
            return jsonify({
                "message": f"Feature '{feature}' must be finite or null."
            }), 400

        row[feature] = number

    input_df = pd.DataFrame([row], columns=FEATURES)

    try:
        raw_score = float(model.predict(input_df)[0])

        if not math.isfinite(raw_score):
            raise ValueError("Model returned a non-finite score.")

    except Exception:
        app.logger.exception("Model prediction failed")
        return jsonify({
            "message": "Model prediction failed."
        }), 500

    score = round(max(0.0, min(100.0, raw_score)), 2)

    return jsonify({
        "healthImpactScore": score,
        "healthImpactCategory": impact_category(score),
        "healthScoreSource": "ml",
        "modelVersion": MODEL_VERSION,
        "disclaimer": (
            "This is a project-defined estimated health-impact score, "
            "not a clinical diagnosis."
        ),
    }), 200


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5001,
        debug=False,
    )
