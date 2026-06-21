
import os
import sys
import joblib
import pandas as pd
from datetime import datetime
import shutil
import torch
from PIL import Image
from torchvision import transforms

def load_tabular_model(base_dir):
    saved_models_dir = os.path.join(base_dir, "../saved_models")
    model = joblib.load(os.path.join(saved_models_dir, "xgboost.pkl")) 
    le = joblib.load(os.path.join(saved_models_dir, "label_encoder.pkl"))
    feature_medians = joblib.load(os.path.join(saved_models_dir, "feature_medians.pkl"))
    feature_names = joblib.load(os.path.join(saved_models_dir, "feature_names.pkl"))
    return model, le, feature_medians, feature_names

def get_valid_inputs():
    print("\n" + "="*70)
    print("                    Enter Tabular Health Data                    ")
    print("="*70)
    
    valid_ranges = {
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
    
    user_data = {}
    user_data["Age"] = get_num_input("Age (years)", valid_ranges["Age"][0], valid_ranges["Age"][1])
    user_data["Systolic BP"] = get_num_input("Systolic Blood Pressure (mmHg)", valid_ranges["Systolic BP"][0], valid_ranges["Systolic BP"][1])
    user_data["Diastolic"] = get_num_input("Diastolic Blood Pressure (mmHg)", valid_ranges["Diastolic"][0], valid_ranges["Diastolic"][1])
    user_data["BS"] = get_num_input("Blood Sugar (mmol/L)", valid_ranges["BS"][0], valid_ranges["BS"][1])
    user_data["Body Temp"] = get_num_input("Body Temperature (°F)", valid_ranges["Body Temp"][0], valid_ranges["Body Temp"][1])
    user_data["BMI"] = get_num_input("Body Mass Index (BMI)", valid_ranges["BMI"][0], valid_ranges["BMI"][1])
    user_data["Previous Complications"] = get_binary_input("Previous Pregnancy Complications")
    user_data["Preexisting Diabetes"] = get_binary_input("Preexisting Diabetes")
    user_data["Gestational Diabetes"] = get_binary_input("Gestational Diabetes")
    user_data["Mental Health"] = get_binary_input("Mental Health Concerns")
    user_data["Heart Rate"] = get_num_input("Heart Rate (bpm)", valid_ranges["Heart Rate"][0], valid_ranges["Heart Rate"][1])
    
    return user_data

def get_num_input(prompt, min_val, max_val):
    while True:
        try:
            value = float(input(f"{prompt} ({min_val} to {max_val}): "))
            if min_val <= value <= max_val:
                return value
            else:
                print(f"Value must be between {min_val} and {max_val}!")
        except ValueError:
            print("Please enter a valid number!")

def get_binary_input(prompt):
    while True:
        inp = input(f"{prompt} (1 = Yes, 0 = No): ").strip()
        if inp in ["0", "1"]:
            return int(inp)
        else:
            print("Please enter 0 or 1!")

def save_collected_tabular(user_data, base_dir):
    data_dir = os.path.join(base_dir, "../datasets/collected_tblr_dataset")
    os.makedirs(data_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_path = os.path.join(data_dir, f"collected_{timestamp}.csv")
    pd.DataFrame([user_data]).to_csv(csv_path, index=False)
    print(f"\n[OK] Tabular data saved to: {csv_path}")
    return csv_path

def load_image_model(base_dir):
    saved_models_dir = os.path.join(base_dir, "../saved_models")
    model = torch.load(os.path.join(saved_models_dir, "densenet121_plane_full_model.pth"), 
                        map_location=torch.device("cuda" if torch.cuda.is_available() else "cpu"))
    le = joblib.load(os.path.join(saved_models_dir, "label_encoder_img.pkl"))
    return model, le

def predict_image(img_path, img_model, img_le):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    transform = transforms.Compose([transforms.Resize((224, 224)), transforms.ToTensor()])
    img = Image.open(img_path).convert("RGB")
    img_tensor = transform(img).unsqueeze(0).to(device)
    img_model.eval()
    with torch.no_grad():
        output = img_model(img_tensor)
        pred_idx = output.argmax(1).item()
        pred_class = img_le.inverse_transform([pred_idx])[0]
        conf = torch.softmax(output, dim=1).max().item()
    return pred_class, conf

def save_collected_image(img_path, base_dir):
    data_dir = os.path.join(base_dir, "../datasets/collected_img_dataset")
    os.makedirs(data_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    ext = os.path.splitext(img_path)[1]
    new_img_path = os.path.join(data_dir, f"collected_{timestamp}{ext}")
    shutil.copy(img_path, new_img_path)
    print(f"\n[OK] Image saved to: {new_img_path}")
    return new_img_path

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    print("="*70)
    print("            Smart Pregnancy Monitoring System - Predictor            ")
    print("="*70)
    
    # Step 1: Get Tabular Data
    tabular_data = get_valid_inputs()
    
    # Save Tabular Data
    save_collected_tabular(tabular_data, base_dir)
    
    # Load Tabular Model
    print("\nLoading tabular model...")
    tab_model, tab_le, tab_meds, tab_feat_names = load_tabular_model(base_dir)
    
    # Prepare input for prediction
    tab_input_df = pd.DataFrame([tabular_data])[tab_feat_names]
    if isinstance(tab_meds, dict):
        tab_input_df = tab_input_df.fillna(pd.Series(tab_meds))
    else:
        tab_input_df = tab_input_df.fillna(tab_meds)
    
    # Predict Tabular
    print("Predicting risk level from tabular data...")
    tab_pred = tab_model.predict(tab_input_df)
    tab_risk = tab_le.inverse_transform(tab_pred)[0]
    print(f"\nTabular Prediction: {tab_risk}")
    
    # Step 2: Ask about Image
    print("\n" + "-"*70)
    has_image = input("Do you have an ultrasound image to upload? (Y/N): ").strip().upper()
    img_pred_class, img_conf, saved_img = None, None, None
    if has_image == "Y":
        img_path_input = input("\nEnter full path to the ultrasound image: ").strip().replace('"','').replace("'","")
        if os.path.exists(img_path_input) and os.path.isfile(img_path_input):
            # Save collected image
            saved_img = save_collected_image(img_path_input, base_dir)
            
            # Load Image Model and Predict
            print("\nLoading image model...")
            img_model, img_le = load_image_model(base_dir)
            img_pred_class, img_conf = predict_image(saved_img, img_model, img_le)
            print(f"Image Prediction: {img_pred_class} (Confidence: {img_conf:.2%})")
        else:
            print("\n[ERROR] Invalid image path, skipping image prediction!")
    
    # Print final results
    print("\n" + "="*70)
    print("                        Final Results                        ")
    print("="*70)
    print(f"Tabular Risk Level Prediction: {tab_risk}")
    if img_pred_class:
        print(f"Ultrasound Plane Prediction: {img_pred_class} (Confidence: {img_conf:.2%})")
    print("="*70)
    print("\nThank you!")
    
if __name__ == "__main__":
    main()
