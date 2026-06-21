
import os
import joblib
import pandas as pd

# ============================================
# PATHS
# ============================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "../../../saved_models")

MODEL_PATHS = {
    "xgboost": os.path.join(SAVED_MODELS_DIR, "xgboost.pkl"),
    "random_forest": os.path.join(SAVED_MODELS_DIR, "random_forest.pkl"),
    "naive_bayes": os.path.join(SAVED_MODELS_DIR, "naive_bayes.pkl")
}

ENCODER_PATH = os.path.join(SAVED_MODELS_DIR, "label_encoder.pkl")
MEDIANS_PATH = os.path.join(SAVED_MODELS_DIR, "feature_medians.pkl")
FEATURE_NAMES_PATH = os.path.join(SAVED_MODELS_DIR, "feature_names.pkl")

# ============================================
# LOAD ASSETS
# ============================================

def load_assets(model_name="xgboost"):
    """Load model and shared assets."""
    print(f"\nLoading Assets for {model_name}...")
    
    model_path = MODEL_PATHS.get(model_name)
    if not model_path or not os.path.exists(model_path):
        print(f"Error: Model '{model_name}' not found at {model_path}")
        return None, None, None, None

    if not all(os.path.exists(p) for p in [ENCODER_PATH, MEDIANS_PATH, FEATURE_NAMES_PATH]):
        print("Error: Shared assets (encoder, medians, or feature names) missing.")
        return None, None, None, None

    model = joblib.load(model_path)
    label_encoder = joblib.load(ENCODER_PATH)
    feature_medians = joblib.load(MEDIANS_PATH)
    feature_names = joblib.load(FEATURE_NAMES_PATH)

    print("Assets Loaded Successfully!")
    return model, label_encoder, feature_medians, feature_names

# ============================================
# PREDICTION FUNCTION
# ============================================

def predict_risk(csv_file_path, model_name="xgboost"):
    """Predict risk level using specified model."""
    
    # Load assets
    model, label_encoder, feature_medians, feature_names = load_assets(model_name)
    if model is None:
        return None

    print(f"Loading Dataset for Prediction from {csv_file_path}...")
    if not os.path.exists(csv_file_path):
        print(f"Error: Prediction dataset not found.")
        return None

    df = pd.read_csv(csv_file_path)
    
    # Keep original dataframe for results
    original_df = df.copy()

    # ============================================
    # PREPROCESSING
    # ============================================

    # Remove target column if exists for prediction features
    if "Risk Level" in df.columns:
        df = df.drop("Risk Level", axis=1)

    # Ensure all required features are present
    missing_cols = set(feature_names) - set(df.columns)
    for col in missing_cols:
        print(f"Warning: Missing column '{col}', filling with training median.")
        df[col] = feature_medians[col]

    # Reorder columns and fill missing values
    df = df[feature_names]
    df = df.fillna(feature_medians)

    # ============================================
    # MAKE PREDICTIONS
    # ============================================

    print(f"Generating predictions using {model_name}...")
    predictions = model.predict(df)
    decoded_predictions = label_encoder.inverse_transform(predictions)

    # ============================================
    # ADD PREDICTIONS TO RESULTS
    # ============================================

    original_df[f"PredictedRiskLevel_{model_name}"] = decoded_predictions

    return original_df


