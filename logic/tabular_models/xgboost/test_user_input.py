
import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "../../../saved_models")

def test_sample_input():
    print("Testing sample input...")
    
    # Load assets
    model = joblib.load(os.path.join(SAVED_MODELS_DIR, "xgboost.pkl"))
    label_encoder = joblib.load(os.path.join(SAVED_MODELS_DIR, "label_encoder.pkl"))
    feature_medians = joblib.load(os.path.join(SAVED_MODELS_DIR, "feature_medians.pkl"))
    feature_names = joblib.load(os.path.join(SAVED_MODELS_DIR, "feature_names.pkl"))
    
    # Test sample 1 (Low risk from dataset)
    sample_low = {
        "Age": 22,
        "Systolic BP": 110,
        "Diastolic": 70,
        "BS": 7.1,
        "Body Temp": 98,
        "BMI": 20.4,
        "Previous Complications": 0,
        "Preexisting Diabetes": 0,
        "Gestational Diabetes": 0,
        "Mental Health": 0,
        "Heart Rate": 74
    }
    
    # Test sample 2 (High risk from dataset)
    sample_high = {
        "Age": 22,
        "Systolic BP": 90,
        "Diastolic": 60,
        "BS": 9,
        "Body Temp": 100,
        "BMI": 18,
        "Previous Complications": 1,
        "Preexisting Diabetes": 1,
        "Gestational Diabetes": 0,
        "Mental Health": 1,
        "Heart Rate": 80
    }
    
    for name, sample in [("Sample Low Risk", sample_low), ("Sample High Risk", sample_high)]:
        input_df = pd.DataFrame([sample])[feature_names].fillna(pd.Series(feature_medians))
        prediction = model.predict(input_df)
        risk_level = label_encoder.inverse_transform(prediction)[0]
        print(f"\n{name}")
        print(f"  Input: {sample}")
        print(f"  Predicted Risk Level: {risk_level}")

if __name__ == "__main__":
    test_sample_input()
