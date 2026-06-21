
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
import joblib

base_dir = os.path.dirname(os.path.abspath(__file__))
saved_models_dir = os.path.join(base_dir, "../../saved_models")
os.makedirs(saved_models_dir, exist_ok=True)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

# Load CSV
csv_path = os.path.join(base_dir, "final_labels.csv")
df = pd.read_csv(csv_path)

valid_classes = [
    'brain-cerebellum', 'brain-hc', 'brain-ventricular',
    'heart-3v', 'heart-3vt', 'heart-4ch', 'heart-other',
    'mid-sagittal-nonstandard', 'mid-sagittal-standard'
]
# Only keep classes that actually exist in our current dataset
df = df[df['label'].isin(valid_classes)].reset_index(drop=True)

print("Filtered CSV shape:", df.shape)
print("Classes present:", df['label'].unique())

# Encode labels
le = LabelEncoder()
df['label_encoded'] = le.fit_transform(df['label'])
num_classes = len(le.classes_)
joblib.dump(le, os.path.join(saved_models_dir, "label_encoder_img.pkl"))
print(f"Label encoder saved!")

# Split data
train_df, val_df = train_test_split(df, test_size=0.2, stratify=df['label_encoded'], random_state=42)
print(f"Train size: {len(train_df)}")
print(f"Validation size: {len(val_df)}")


# Dataset class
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


# Transformations
train_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomRotation(5),
    transforms.RandomHorizontalFlip(p=0.2),
    transforms.ToTensor(),
])
val_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])
train_ds = FetalPlaneDataset(train_df, train_transforms)
val_ds = FetalPlaneDataset(val_df, val_transforms)
train_loader = DataLoader(train_ds, batch_size=8, shuffle=True)
val_loader = DataLoader(val_ds, batch_size=8, shuffle=False)


# Model setup
model = models.densenet121(weights="IMAGENET1K_V1")
model.classifier = nn.Linear(1024, num_classes)
model = model.to(device)
print("DenseNet121 model initialized!")

# Compute class weights
class_counts = train_df['label_encoded'].value_counts().sort_index().values
class_weights = 1.0 / class_counts
class_weights = class_weights / class_weights.max()
class_weights_tensor = torch.tensor(class_weights, dtype=torch.float).to(device)
print("Class weights:", class_weights_tensor)

# Loss and optimizer
criterion = nn.CrossEntropyLoss(weight=class_weights_tensor)
optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)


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
    return total_loss / len(loader), acc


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
    return total_loss / len(loader), acc


# Train loop
EPOCHS = 10
print(f"\nStarting training for {EPOCHS} epochs!")
for epoch in range(EPOCHS):
    train_loss, train_acc = train_one_epoch(model, train_loader)
    val_loss, val_acc = validate_one_epoch(model, val_loader)
    print(f"\nEpoch {epoch+1}/{EPOCHS}")
    print(f" Train Loss: {train_loss:.4f} | Train Acc: {train_acc:.2f}%")
    print(f" Val Loss:   {val_loss:.4f} | Val Acc:   {val_acc:.2f}%")


# Save full model
model_save_path = os.path.join(saved_models_dir, "densenet121_plane_full_model.pth")
torch.save(model, model_save_path)
print(f"\nModel saved to {model_save_path}!")

# Evaluate final model
model.eval()
preds, trues = [], []
with torch.no_grad():
    for imgs, labels in val_loader:
        imgs, labels = imgs.to(device), labels.to(device)
        outputs = model(imgs)
        preds.extend(outputs.argmax(1).cpu().numpy())
        trues.extend(labels.cpu().numpy())
print("\nClassification Report:")
print(classification_report(trues, preds, target_names=le.classes_))
