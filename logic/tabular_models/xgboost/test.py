
import os
import pandas as pd
from predict import predict_risk

# ============================================
# PATHS
# ============================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_PATH = os.path.join(BASE_DIR, "../../../datasets/tabular_dataset/Dataset - Updated.csv")

# ============================================
# RUN TEST
# ============================================

print("\n===================================")
print("RUNNING MULTI-MODEL TEST")
print("===================================")

models_to_test = ["xgboost", "random_forest", "naive_bayes"]
all_results = None

for model_name in models_to_test:
    results = predict_risk(TEST_DATA_PATH, model_name=model_name)
    
    if results is not None:
        if all_results is None:
            all_results = results
        else:
            # Add only the prediction column to all_results
            pred_col = f"PredictedRiskLevel_{model_name}"
            all_results[pred_col] = results[pred_col]

if all_results is not None:
    # ============================================
    # DISPLAY RESULTS
    # ============================================

    print("\nPrediction Results (First 10 rows):\n")
    cols_to_show = ["Risk Level"] + [f"PredictedRiskLevel_{m}" for m in models_to_test if f"PredictedRiskLevel_{m}" in all_results.columns]
    # Filter columns that actually exist
    cols_to_show = [c for c in cols_to_show if c in all_results.columns]
    print(all_results[cols_to_show].head(10))

    # ============================================
    # SAVE RESULTS
    # ============================================

    OUTPUT_FILE = os.path.join(BASE_DIR, "multi_model_prediction_results.csv")
    all_results.to_csv(OUTPUT_FILE, index=False)

    print(f"\nMulti-model Prediction Results Saved to {OUTPUT_FILE}")
else:
    print("\nTest Failed: Could not generate predictions for any model.")

