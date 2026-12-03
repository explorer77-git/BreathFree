import joblib
import pandas as pd


# ==========================================
# 1. LOAD SAVED MODEL
# ==========================================

model_path = "models/breathfree_gradient_boosting.joblib"

model = joblib.load(model_path)

print("Model loaded successfully!")


# ==========================================
# 2. SAMPLE USER INPUT
# ==========================================

user_data = {
    "age": 35,
    "sex": 1,
    "height_cm": 170,
    "weight_kg": 75,
    "bmi": 26.0,

    "pulse_bpm": 78,
    "systolic_bp": 125,
    "diastolic_bp": 80,

    "fev1_ml": 3200,
    "fvc_ml": 4000,
    "FEV1_FVC": 0.80,
    "pef_ml_s": 450,

    "total_cholesterol_mg_dl": 190,

    "cigarettes_per_day": 10,
    "smoking_start_age": 25,
    "smoking_duration_years": 10,

    "smoking_Current - every day": 1,
    "smoking_Current - some days": 0,
    "smoking_Not current": 0,
    "smoking_Unknown": 0
}


# ==========================================
# 3. CONVERT TO DATAFRAME
# ==========================================

input_data = pd.DataFrame([user_data])


# ==========================================
# 4. PREDICT
# ==========================================

prediction = model.predict(input_data)

score = prediction[0]


# ==========================================
# 5. KEEP SCORE BETWEEN 0 AND 100
# ==========================================

score = max(0, min(100, score))


# ==========================================
# 6. INTERPRETATION
# ==========================================

if score < 20:
    category = "Low Impact"

elif score < 40:
    category = "Mild Impact"

elif score < 60:
    category = "Moderate Impact"

elif score < 80:
    category = "High Impact"

else:
    category = "Very High Impact"


# ==========================================
# 7. DISPLAY RESULT
# ==========================================

print()
print("========================================")
print("          BREATHFREE RESULT")
print("========================================")

print(f"Estimated Health Impact Score : {score:.2f} / 100")
print(f"Impact Category               : {category}")

print("========================================")