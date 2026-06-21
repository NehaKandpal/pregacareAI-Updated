
# --- Cell 1 ---
import os
import pandas as pd
from tqdm import tqdm

BASE = "/kaggle/input"

paths = {
    "brain": "/kaggle/input/fetal-brain-anomalies-ultrasound-1/content/drive/MyDrive/Dataset/Fetal-Brain-1.8k",

    "fetal_planes": "/kaggle/input/fetal-planes-db-dataset/Fetal_Planes_DB",

    # Heart 4-chamber — include all three subfolders
    "heart_4ch_training": "/kaggle/input/fetal-heart-four-chamber-ultrasound-image/training/images",
    "heart_4ch_validation": "/kaggle/input/fetal-heart-four-chamber-ultrasound-image/validation/images",
    "heart_4ch_testing": "/kaggle/input/fetal-heart-four-chamber-ultrasound-image/testing/images",

    "heart_ft": "/kaggle/input/first-trimester-fetal-echocardiography/Fetal Echocardiography First Trimester",

    "nt_dataset": "/kaggle/input/dataset-for-fetus-framework/Dataset for Fetus Framework",

    "maternal_fetal_planes": "/kaggle/input/maternal-fetal-ultrasound-planes/dataset"
}


# ---------------------------------------------------------
# LABELING FUNCTION
# ---------------------------------------------------------
def get_label(img_path):
    p = img_path.lower()

    # -----------------------------
    # BRAIN (normal + abnormal)
    # -----------------------------
    if "fetal-brain-1.8k" in p or "fetal-brain-abnormalities" in p:
        if "hc" in p or "thal" in p:
            return "brain-hc"            # Combine HC + thalamic into a single class
        if "vent" in p:
            return "brain-ventricular"
        if "cerebell" in p:
            return "brain-cerebellum"
        return "unknown"

    # -----------------------------
    # HEART 4CH — ONLY images folder
    # -----------------------------
    if "fetal-heart-four-chamber-ultrasound-image" in p:
        parent_folder = os.path.basename(os.path.dirname(p))
        if parent_folder == "images":
            return "heart-4ch"

    # -----------------------------
    # FIRST TRIMESTER HEART (3V, 3VT, etc.)
    # -----------------------------
    if "fetal echocardiography first trimester" in p:
        if "/v sign" in p or "/x sign" in p:
            return "heart-3vt"
        if "/aorta" in p or "/flows" in p:
            return "heart-3v"
        if "/other" in p:
            return "heart-other"
        return "unknown"

    # -----------------------------
    # NT DATASET
    # -----------------------------
    if "dataset for fetus framework" in p:
        if "/standard" in p:
            return "mid-sagittal-standard"
        if "/non-standard" in p:
            return "mid-sagittal-nonstandard"
        return "unknown"

    # -----------------------------
    # FETAL PLANES DB
    # -----------------------------
    if "fetal_planes_db" in p or "fetal-planes-db-dataset" in p:
        if "fetal abdomen" in p:
            return "abdomen"
        if "fetal brain" in p:
            return "brain-hc"  # Combine HC + thalamic here
        if "fetal femur" in p:
            return "femur"
        if "fetal thorax" in p:
            return "thorax"
        if "maternal cervix" in p:
            return "cervix"
        return "unknown"

    # -----------------------------
    # maternal-fetal dataset
    # -----------------------------
    if "maternal-fetal-ultrasound-planes" in p:
        if "hc" in p or "trans-thalamic" in p:
            return "brain-hc"  # Combine HC + thalamic here
        if "trans-ventricular" in p:
            return "brain-ventricular"
        if "trans-cerebellum" in p:
            return "brain-cerebellum"
        return "unknown"

    return "unknown"


# ---------------------------------------------------------
# COLLECT IMAGES
# ---------------------------------------------------------
all_rows = []

def add_images(root):
    for r, d, f in os.walk(root):
        for file in f:
            if file.lower().endswith((".jpg", ".png", ".jpeg")):
                full = os.path.join(r, file)
                label = get_label(full)
                all_rows.append([full, label])


for key, path in paths.items():
    if os.path.exists(path):
        print("Scanning:", path)
        add_images(path)
    else:
        print("Missing:", path)


# ---------------------------------------------------------
# SAVE CSV
# ---------------------------------------------------------
df = pd.DataFrame(all_rows, columns=["image_path", "label"])
csv_path = "/kaggle/working/final_labels.csv"
df.to_csv(csv_path, index=False)

print("DONE! Total images:", len(df))
df.head()

# --- Cell 2 ---
import os
import pandas as pd
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import models, transforms
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

# --- Cell 3 ---
# Load the CSV you already created
csv_path = "/kaggle/working/final_labels.csv"
df = pd.read_csv(csv_path)

# Keep only the 9 relevant classes
valid_classes = [
    'brain-cerebellum','brain-hc','brain-ventricular',
    'heart-3v','heart-3vt','heart-4ch','heart-other',
    'mid-sagittal-nonstandard','mid-sagittal-standard'
]
df = df[df['label'].isin(valid_classes)].reset_index(drop=True)
print("Filtered CSV shape:", df.shape)
print("Classes:", df['label'].unique())

# --- Cell 4 ---
# Encode labels to 0-8
le = LabelEncoder()
df['label_encoded'] = le.fit_transform(df['label'])
num_classes = len(le.classes_)

# Split into train/val (stratified)
train_df, val_df = train_test_split(df, test_size=0.2, stratify=df['label_encoded'], random_state=42)

print("Train size:", len(train_df))
print("Validation size:", len(val_df))

# --- Cell 5 ---
class FetalPlaneDataset(Dataset):
    def __init__(self, df, transform=None):
        self.df = df
        self.transform = transform

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        img = Image.open(row['image_path']).convert("RGB")
        if self.transform:
            img = self.transform(img)
        label = row['label_encoded']
        return img, label

# --- Cell 6 ---
# Light medical-safe augmentation
train_transforms = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.RandomRotation(5),
    transforms.RandomHorizontalFlip(p=0.2),
    transforms.ToTensor(),
])

val_transforms = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
])

train_ds = FetalPlaneDataset(train_df, train_transforms)
val_ds   = FetalPlaneDataset(val_df, val_transforms)

train_loader = DataLoader(train_ds, batch_size=32, shuffle=True, num_workers=2)
val_loader   = DataLoader(val_ds, batch_size=32, shuffle=False, num_workers=2)

# --- Cell 7 ---
class_counts = train_df['label_encoded'].value_counts().sort_index().values
class_weights = 1.0 / class_counts
class_weights = class_weights / class_weights.max()  # normalize
class_weights_tensor = torch.tensor(class_weights, dtype=torch.float).to(device)
print("Class weights:", class_weights_tensor)

# --- Cell 8 ---
model = models.densenet121(weights="IMAGENET1K_V1")
model.classifier = nn.Linear(1024, num_classes)
model = model.to(device)

criterion = nn.CrossEntropyLoss(weight=class_weights_tensor)
optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)

print(model)

# --- Cell 9 ---
def train_one_epoch(model, loader):
    model.train()
    total_loss = 0
    preds, trues = [], []
    for imgs, labels in loader:
        imgs, labels = imgs.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(imgs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        preds.extend(outputs.argmax(1).cpu().numpy())
        trues.extend(labels.cpu().numpy())

    acc = accuracy_score(trues, preds) * 100
    return total_loss/len(loader), acc

def validate_one_epoch(model, loader):
    model.eval()
    total_loss = 0
    preds, trues = [], []
    with torch.no_grad():
        for imgs, labels in loader:
            imgs, labels = imgs.to(device), labels.to(device)
            outputs = model(imgs)
            loss = criterion(outputs, labels)
            total_loss += loss.item()
            preds.extend(outputs.argmax(1).cpu().numpy())
            trues.extend(labels.cpu().numpy())
    acc = accuracy_score(trues, preds) * 100
    return total_loss/len(loader), acc

# --- Cell 10 ---
EPOCHS = 20

for epoch in range(EPOCHS):
    train_loss, train_acc = train_one_epoch(model, train_loader)
    val_loss, val_acc = validate_one_epoch(model, val_loader)

    print(f"Epoch {epoch+1}/{EPOCHS}")
    print(f" Train Loss: {train_loss:.4f} | Train Acc: {train_acc:.2f}%")
    print(f" Val Loss:   {val_loss:.4f} | Val Acc:   {val_acc:.2f}%")

# --- Cell 11 ---
model.eval()
preds, trues = [], []

with torch.no_grad():
    for imgs, labels in val_loader:
        imgs, labels = imgs.to(device), labels.to(device)
        outputs = model(imgs)
        preds.extend(outputs.argmax(1).cpu().numpy())
        trues.extend(labels.cpu().numpy())

# Confusion Matrix
cm = confusion_matrix(trues, preds)
plt.figure(figsize=(10,8))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=le.classes_, yticklabels=le.classes_, cmap='Blues')
plt.xlabel("Predicted")
plt.ylabel("True")
plt.show()

# Classification Report
print(classification_report(trues, preds, target_names=le.classes_))

# --- Cell 12 ---
# If you have a separate test CSV or folder, load it
# For demonstration, using val_df as test set
test_df = val_df.copy()

class FetalTestDataset(Dataset):
    def __init__(self, df, transform=None):
        self.df = df
        self.transform = transform
        
    def __len__(self):
        return len(self.df)
    
    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        img = Image.open(row['image_path']).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, row['image_path']  # return path for saving

test_transforms = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor()
])

test_ds = FetalTestDataset(test_df, test_transforms)
test_loader = DataLoader(test_ds, batch_size=32, shuffle=False, num_workers=2)

# ------------------------
# Predict
# ------------------------
model.eval()
pred_labels = []

with torch.no_grad():
    for imgs, paths in test_loader:
        imgs = imgs.to(device)
        outputs = model(imgs)
        preds = outputs.argmax(1).cpu().numpy()
        pred_labels.extend(preds)

# Map numeric labels back to class names
pred_class_names = le.inverse_transform(pred_labels)

# Save predictions to CSV
pred_df = pd.DataFrame({
    "image_path": test_df['image_path'],
    "pred_label": pred_class_names
})

pred_csv_path = "/kaggle/working/test_predictions.csv"
pred_df.to_csv(pred_csv_path, index=False)
print(f"Saved predictions to {pred_csv_path}")
pred_df.head()

# --- Cell 13 ---
# Save full model (weights + architecture)
torch.save(model, "/kaggle/working/densenet121_plane_full_model.pth")