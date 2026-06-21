
import os
import sys

# Add the current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Import the script
from predict_user_input import load_assets

def test_with_sample_inputs():
    print("="*60)
    print("Testing with Sample Inputs")
    print("="*60)
    
    # Sample Input Data (from earlier test)
    sample_data = {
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
    
    # Load model assets
    model, label_encoder, feature_medians, feature_names = load_assets()
    
    # Process inputs
    import pandas as pd
    input_df = pd.DataFrame([sample_data])[feature_names]
    input_df = input_df.fillna(pd.Series(feature_medians))
    
    # Predict
    prediction = model.predict(input_df)
    risk_level = label_encoder.inverse_transform(prediction)[0]
    
    # Display result
    print("\n" + "="*60)
    print("                      RISK PREDICTION RESULT                      ")
    print("="*60)
    
    if risk_level == "High":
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

if __name__ == "__main__":
    test_with_sample_inputs()
