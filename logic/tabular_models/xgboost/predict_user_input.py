
import os
import sys
import json
import joblib
import pandas as pd
from datetime import datetime

# ============================================
# Configuration & Paths
# ============================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "../../../saved_models")

# ============================================
# Load All Required Assets
# ============================================
def load_assets():
    # Load all assets
    model = joblib.load(os.path.join(SAVED_MODELS_DIR, "xgboost.pkl"))
    label_encoder = joblib.load(os.path.join(SAVED_MODELS_DIR, "label_encoder.pkl"))
    feature_medians = joblib.load(os.path.join(SAVED_MODELS_DIR, "feature_medians.pkl"))
    feature_names = joblib.load(os.path.join(SAVED_MODELS_DIR, "feature_names.pkl"))
    return model, label_encoder, feature_medians, feature_names

# ============================================
# Valid Ranges (from Training Data)
# ============================================
VALID_RANGES = {
    "Age": (17, 48),
    "Systolic BP": (90, 200),
    "Diastolic": (60, 140),
    "BS": (5.2, 19.0),
    "Body Temp": (97, 102),
    "BMI": (17, 35),
    "Previous Complications": (0, 1),
    "Preexisting Diabetes": (0, 1),
    "Gestational Diabetes": (0, 1),
    "Mental Health": (0, 1),
    "Heart Rate": (60, 92)
}

# ============================================
# Predict Function
# ============================================
def predict(user_data):
    # Load assets
    model, label_encoder, feature_medians, feature_names = load_assets()
    
    # Convert user data to DataFrame and ensure features match training
    input_df = pd.DataFrame([user_data])[feature_names]
    
    # Fill any missing values with training medians
    input_df = input_df.fillna(pd.Series(feature_medians))
    
    # Predict
    prediction = model.predict(input_df)
    risk_level = label_encoder.inverse_transform(prediction)[0]
    
    # Map to UI labels
    ui_risk_level = "High Risk" if risk_level == "High" else "Low Risk"
    
    return {
        "riskLevel": ui_risk_level,
        "originalRiskLevel": risk_level,
        "explanation": f"AI Risk Assessment: {ui_risk_level}",
        "recommendations": [
            "Please consult a healthcare professional immediately!" if ui_risk_level == "High Risk" 
            else "Great! Continue with regular prenatal check-ups."
        ]
    }

# ============================================
# Main Function (handles both CLI and JSON input)
# ============================================
def main():
    # Check if input is from stdin (JSON)
    if not sys.stdin.isatty():
        # Read JSON from stdin
        input_data = json.load(sys.stdin)
        result = predict(input_data)
        print(json.dumps(result))
        return
    
    # Original CLI mode
    print("\n" + "="*60)
    print("          PREGNANCY RISK ASSESSMENT TOOL          ")
    print("="*60)
    print("\nWelcome! This tool will help you assess your pregnancy risk level")
    print("based on your health data. Please fill in the following information.\n")
    
    # Load assets
    model, label_encoder, feature_medians, feature_names = load_assets()
    print("[OK] Model and resources loaded successfully!")
    
    # Get user inputs
    print("\n" + "="*60)
    print("Please Enter Your Health Details:")
    print("="*60)
    
    def get_numeric_input(prompt, min_val, max_val):
        while True:
            try:
                value = float(input(prompt))
                if min_val <= value <= max_val:
                    return value
                else:
                    print(f"\n[ERROR] Please enter a value between {min_val} and {max_val}. Try again.\n")
            except ValueError:
                print("\n[ERROR] Please enter a valid number. Try again.\n")

    def get_binary_input(prompt):
        while True:
            response = input(prompt + "\n    1. Yes\n    0. No\n    Enter your choice: ").strip()
            if response in ["1", "0"]:
                return int(response)
            else:
                print("\n[ERROR] Please enter either 1 (Yes) or 0 (No). Try again.\n")
    
    user_data = {
        "Age": get_numeric_input(f"\n1. Age (years, {VALID_RANGES['Age'][0]} to {VALID_RANGES['Age'][1]}): ", *VALID_RANGES["Age"]),
        "Systolic BP": get_numeric_input(f"\n2. Systolic Blood Pressure (mmHg, {VALID_RANGES['Systolic BP'][0]} to {VALID_RANGES['Systolic BP'][1]}): ", *VALID_RANGES["Systolic BP"]),
        "Diastolic": get_numeric_input(f"\n3. Diastolic Blood Pressure (mmHg, {VALID_RANGES['Diastolic'][0]} to {VALID_RANGES['Diastolic'][1]}): ", *VALID_RANGES["Diastolic"]),
        "BS": get_numeric_input(f"\n4. Blood Sugar (mmol/L, {VALID_RANGES['BS'][0]} to {VALID_RANGES['BS'][1]}): ", *VALID_RANGES["BS"]),
        "Body Temp": get_numeric_input(f"\n5. Body Temperature (°F, {VALID_RANGES['Body Temp'][0]} to {VALID_RANGES['Body Temp'][1]}): ", *VALID_RANGES["Body Temp"]),
        "BMI": get_numeric_input(f"\n6. Body Mass Index (BMI, {VALID_RANGES['BMI'][0]} to {VALID_RANGES['BMI'][1]}): ", *VALID_RANGES["BMI"]),
        "Previous Complications": get_binary_input("\n7. Any Previous Pregnancy Complications?"),
        "Preexisting Diabetes": get_binary_input("\n8. Preexisting Diabetes?"),
        "Gestational Diabetes": get_binary_input("\n9. Gestational Diabetes?"),
        "Mental Health": get_binary_input("\n10. Mental Health Concerns?"),
        "Heart Rate": get_numeric_input(f"\n11. Heart Rate (bpm, {VALID_RANGES['Heart Rate'][0]} to {VALID_RANGES['Heart Rate'][1]}): ", *VALID_RANGES["Heart Rate"])
    }
    
    # Show confirmation of inputs
    print("\n" + "="*60)
    print("You Entered the Following Details:")
    print("-"*60)
    for key, value in user_data.items():
        display_value = "Yes" if value == 1 else "No" if value == 0 else value
        print(f"{key}: {display_value}")
    
    confirm = input("\nIs this information correct? (Y/N): ").strip().upper()
    if confirm != "Y":
        print("\nPlease restart the tool to enter the details again.")
        return
    
    # --- Task 1: Save collected data ---
    collected_tblr_dir = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), 
        "../../../datasets/collected_tblr_dataset"
    )
    os.makedirs(collected_tblr_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_filename = os.path.join(collected_tblr_dir, f"collected_data_{timestamp}.csv")
    pd.DataFrame([user_data]).to_csv(csv_filename, index=False)
    print(f"\n[OK] Data saved successfully to {csv_filename}")
    # ------------------------------
    
    result = predict(user_data)
    
    print("\n" + "="*60)
    print("                      RISK PREDICTION RESULT                      ")
    print("="*60)
    
    if result["riskLevel"] == "High Risk":
        print("\n" + "*"*60)
        print("                    HIGH RISK LEVEL DETECTED                    ")
        print("*"*60)
        print("\n[IMPORTANT] Please consult a healthcare professional immediately!")
    else:
        print("\n" + "-"*60)
        print("                    LOW RISK LEVEL                    ")
        print("-"*60)
        print("\n[OK] Great! Continue with regular prenatal check-ups.")
    
    print("\n" + "="*60)
    print("Thank you for using this tool!")
    print("="*60)

# ============================================
# Run the tool
# ============================================
if __name__ == "__main__":
    main()
