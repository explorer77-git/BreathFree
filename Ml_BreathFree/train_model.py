import os
import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split, KFold, cross_val_score
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


# =========================================================
# 1. LOAD DATASET
# =========================================================

df = pd.read_csv(
    "data/BreathFree_NHANES_2011_2012_ML_FINAL_NO_LEAKAGE.csv"
)

print("Dataset:", df.shape)


# =========================================================
# 2. REMOVE PARTICIPANT ID
# =========================================================

df = df.drop(columns=["SEQN"])


# =========================================================
# 3. FEATURES AND TARGET
# =========================================================

X = df.drop(columns=["health_impact_score"])
y = df["health_impact_score"]

print("Features:", X.shape)
print("Target:", y.shape)


# =========================================================
# 4. TRAIN / TEST SPLIT
# =========================================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)

print("Training:", X_train.shape)
print("Testing :", X_test.shape)


# =========================================================
# 5. FEATURE LIST
# =========================================================

features = [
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
    "smoking_Unknown"
]


# =========================================================
# 6. PREPROCESSING
# =========================================================

preprocessor = ColumnTransformer([
    (
        "numerical",
        Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler())
        ]),
        features
    )
])

X_train_processed = preprocessor.fit_transform(X_train)
X_test_processed = preprocessor.transform(X_test)


# =========================================================
# 7. LINEAR REGRESSION
# =========================================================

linear_model = LinearRegression()

linear_model.fit(X_train_processed, y_train)

linear_pred = linear_model.predict(X_test_processed)

linear_mae = mean_absolute_error(y_test, linear_pred)
linear_rmse = np.sqrt(mean_squared_error(y_test, linear_pred))
linear_r2 = r2_score(y_test, linear_pred)


# =========================================================
# 8. RANDOM FOREST
# =========================================================

rf_model = RandomForestRegressor(
    n_estimators=200,
    random_state=42,
    n_jobs=-1
)

rf_model.fit(X_train_processed, y_train)

rf_pred = rf_model.predict(X_test_processed)

rf_mae = mean_absolute_error(y_test, rf_pred)
rf_rmse = np.sqrt(mean_squared_error(y_test, rf_pred))
rf_r2 = r2_score(y_test, rf_pred)


# =========================================================
# 9. GRADIENT BOOSTING
# =========================================================

gb_model = GradientBoostingRegressor(
    n_estimators=200,
    learning_rate=0.05,
    max_depth=3,
    random_state=42
)

gb_model.fit(X_train_processed, y_train)

gb_pred = gb_model.predict(X_test_processed)

gb_mae = mean_absolute_error(y_test, gb_pred)
gb_rmse = np.sqrt(mean_squared_error(y_test, gb_pred))
gb_r2 = r2_score(y_test, gb_pred)


# =========================================================
# 10. MODEL COMPARISON
# =========================================================

comparison = pd.DataFrame({
    "Model": [
        "Linear Regression",
        "Random Forest",
        "Gradient Boosting"
    ],
    "MAE": [
        linear_mae,
        rf_mae,
        gb_mae
    ],
    "RMSE": [
        linear_rmse,
        rf_rmse,
        gb_rmse
    ],
    "R2": [
        linear_r2,
        rf_r2,
        gb_r2
    ]
})

comparison = comparison.round(3)

print("\n========== MODEL COMPARISON ==========")
print(comparison.to_string(index=False))

comparison.to_csv(
    "model_comparison.csv",
    index=False
)


# =========================================================
# 11. FEATURE IMPORTANCE
# =========================================================

feature_names = preprocessor.get_feature_names_out()

importance = pd.DataFrame({
    "Feature": feature_names,
    "Importance": gb_model.feature_importances_
})

importance = importance.sort_values(
    by="Importance",
    ascending=False
)

print("\n========== TOP FEATURES ==========")
print(importance.head(10).to_string(index=False))

importance.to_csv(
    "gradient_boosting_feature_importance.csv",
    index=False
)


# =========================================================
# 12. 5-FOLD CROSS-VALIDATION
# =========================================================

kf = KFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

cv_pipeline = Pipeline([
    (
        "preprocessing",
        ColumnTransformer([
            (
                "numerical",
                Pipeline([
                    ("imputer", SimpleImputer(strategy="median")),
                    ("scaler", StandardScaler())
                ]),
                features
            )
        ])
    ),
    (
        "model",
        GradientBoostingRegressor(
            n_estimators=200,
            learning_rate=0.05,
            max_depth=3,
            random_state=42
        )
    )
])

cv_scores = cross_val_score(
    cv_pipeline,
    X,
    y,
    cv=kf,
    scoring="r2"
)

print("\n========== 5-FOLD CROSS-VALIDATION ==========")

for i, score in enumerate(cv_scores, 1):
    print(f"Fold {i}: {score:.3f}")

print("Mean R2:", round(cv_scores.mean(), 3))
print("Std R2 :", round(cv_scores.std(), 3))


# =========================================================
# 13. SAVE TEST PREDICTIONS
# =========================================================

predictions = pd.DataFrame({
    "Actual_Score": y_test.values,
    "Predicted_Score": gb_pred
})

predictions["Absolute_Error"] = (
    predictions["Actual_Score"]
    - predictions["Predicted_Score"]
).abs()

predictions.to_csv(
    "gradient_boosting_predictions.csv",
    index=False
)


# =========================================================
# 14. SAVE ACTUAL VS PREDICTED GRAPH
# =========================================================

plt.figure(figsize=(8, 6))

plt.scatter(
    y_test,
    gb_pred,
    alpha=0.6
)

plt.plot(
    [y_test.min(), y_test.max()],
    [y_test.min(), y_test.max()],
    linestyle="--"
)

plt.xlabel("Actual Health Impact Score")
plt.ylabel("Predicted Health Impact Score")
plt.title("Gradient Boosting: Actual vs Predicted")

plt.grid(True)
plt.tight_layout()

plt.savefig(
    "actual_vs_predicted.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# =========================================================
# 15. SAVE FINAL MODEL
# =========================================================

os.makedirs("models", exist_ok=True)

final_pipeline = Pipeline([
    (
        "preprocessing",
        ColumnTransformer([
            (
                "numerical",
                Pipeline([
                    ("imputer", SimpleImputer(strategy="median")),
                    ("scaler", StandardScaler())
                ]),
                features
            )
        ])
    ),
    (
        "model",
        GradientBoostingRegressor(
            n_estimators=200,
            learning_rate=0.05,
            max_depth=3,
            random_state=42
        )
    )
])

final_pipeline.fit(
    X_train,
    y_train
)

joblib.dump(
    final_pipeline,
    "models/breathfree_gradient_boosting.joblib"
)


# =========================================================
# 16. FINAL STATUS
# =========================================================

print("\n========================================")
print("BreathFree ML TRAINING COMPLETED")
print("========================================")

print("\nFinal Test Performance:")
print(f"MAE  : {gb_mae:.3f}")
print(f"RMSE : {gb_rmse:.3f}")
print(f"R2   : {gb_r2:.3f}")

print("\n5-Fold CV:")
print(f"Mean R2: {cv_scores.mean():.3f}")
print(f"Std R2 : {cv_scores.std():.3f}")

print("\nFiles created:")
print("- model_comparison.csv")
print("- gradient_boosting_feature_importance.csv")
print("- gradient_boosting_predictions.csv")
print("- actual_vs_predicted.png")
print("- models/breathfree_gradient_boosting.joblib")

print("\nModel saved successfully.")