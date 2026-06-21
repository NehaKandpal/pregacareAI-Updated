
import os
import pandas as pd
import torch
from PIL import Image
from torchvision import transforms
import joblib

base_dir = os.path.dirname(os.path.abspath(__file__))
saved_models_dir = os.path.join(base_dir, "../../saved_models")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def predict_single_image(image_path):
    # Load model and encoder
    model = torch.load(os.path.join(saved_models_dir, "densenet121_plane_full_model.pth"), map_location=device)
    model.eval()
    le = joblib.load(os.path.join(saved_models_dir, "label_encoder_img.pkl"))
    
    # Load and preprocess image
    transform = transforms.Compose([
        transforms.Resize((224,224)),
        transforms.ToTensor()
    ])
    img = Image.open(image_path).convert("RGB")
    img_tensor = transform(img).unsqueeze(0).to(device)
    
    # Predict
    with torch.no_grad():
        outputs = model(img_tensor)
        pred_idx = outputs.argmax(1).item()
        pred_class = le.inverse_transform([pred_idx])[0]
        confidence = torch.softmax(outputs, dim=1).max().item()
    
    return pred_class, confidence

def predict_directory(dir_path):
    model = torch.load(os.path.join(saved_models_dir, "densenet121_plane_full_model.pth"), map_location=device)
    model.eval()
    le = joblib.load(os.path.join(saved_models_dir, "label_encoder_img.pkl"))
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor()
    ])
    all_preds = []
    for root, dirs, files in os.walk(dir_path):
        for f in files:
            if f.lower().endswith((".png", ".jpg", ".jpeg")):
                img_path = os.path.join(root, f)
                img = Image.open(img_path).convert("RGB")
                img_tensor = transform(img).unsqueeze(0).to(device)
                with torch.no_grad():
                    outputs = model(img_tensor)
                    pred_idx = outputs.argmax(1).item()
                    pred_class = le.inverse_transform([pred_idx])[0]
                    all_preds.append([img_path, pred_class])
    pred_df = pd.DataFrame(all_preds, columns=["image_path", "pred_label"])
    return pred_df

if __name__ == "__main__":
    print("="*60)
    print("               DenseNet121 Fetal Plane Predictor                ")
    print("="*60)
    choice = input("\nPredict single image (1) or directory (2)? Enter 1 or 2: ").strip()
    if choice == "1":
        img_path = input("\nEnter full image path: ").strip().replace('"','').replace("'","")
        if not os.path.exists(img_path) or not os.path.isfile(img_path):
            print("\n[ERROR] Invalid path!")
        else:
            pred_class, conf = predict_single_image(img_path)
            print(f"\n[OK] Prediction: {pred_class} (confidence: {conf:.2%})")
    elif choice == "2":
        dir_path = input("\nEnter directory path: ").strip().replace('"','').replace("'","")
        if not os.path.exists(dir_path) or not os.path.isdir(dir_path):
            print("\n[ERROR] Invalid path!")
        else:
            pred_df = predict_directory(dir_path)
            save_path = os.path.join(base_dir, "img_preds.csv")
            pred_df.to_csv(save_path, index=False)
            print(f"\n[OK] Saved {len(pred_df)} predictions to {save_path}")
    else:
        print("\n[ERROR] Invalid choice!")
