
import os
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from xgboost import XGBClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold,
    cross_val_score
)
from sklearn.preprocessing import LabelEncoder
from evaluate import evaluate_model

# ============================================
# PATHS
# ============================================

# Base directory of the current script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Data path
DATA_PATH = os.path.join(BASE_DIR, "../../../datasets/tabular_dataset/Dataset - Updated.csv")

# Save paths for models
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "../../../saved_models")
os.makedirs(SAVED_MODELS_DIR, exist_ok=True)

MODEL_PATHS = {
    "xgboost": os.path.join(SAVED_MODELS_DIR, "xgboost.pkl"),
    "random_forest": os.path.join(SAVED_MODELS_DIR, "random_forest.pkl"),
    "naive_bayes": os.path.join(SAVED_MODELS_DIR, "naive_bayes.pkl")
}

ENCODER_SAVE_PATH = os.path.join(SAVED_MODELS_DIR, "label_encoder.pkl")
MEDIANS_SAVE_PATH = os.path.join(SAVED_MODELS_DIR, "feature_medians.pkl")
FEATURE_NAMES_PATH = os.path.join(SAVED_MODELS_DIR, "feature_names.pkl")

# Plots directory
PLOTS_DIR = os.path.join(BASE_DIR, "plots")
os.makedirs(PLOTS_DIR, exist_ok=True)

# ============================================
# LOAD DATASET
# ============================================

print("\nLoading Dataset...")
if not os.path.exists(DATA_PATH):
    print(f"Error: Dataset not found at {DATA_PATH}")
    exit(1)

df = pd.read_csv(DATA_PATH)
print("\nDataset Loaded Successfully!")

# ============================================
# EXPLORATORY DATA ANALYSIS (EDA)
# ============================================

print("\n===================================")
print("EXPLORATORY DATA ANALYSIS")
print("===================================\n")

# Check for missing values
print('Missing values per column:')
print(df.isnull().sum())

# For EDA, we'll use a clean version
df_clean = df.dropna().copy()
print('\nDataFrame shape after dropping missing values:', df_clean.shape)

# Histograms for each numeric feature
numeric_cols = df_clean.select_dtypes(include=[np.number]).columns
print(f"\nGenerating Histograms for: {list(numeric_cols)}")

for col in numeric_cols:
    plt.figure(figsize=(6, 4))
    sns.histplot(df_clean[col], kde=True, color='skyblue')
    plt.title(f'Histogram of {col}')
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, f'histogram_{col.replace(" ", "_")}.png'))
    plt.close()

# Pair Plot to explore relationships between numeric features
print("\nGenerating Pair Plot...")
sns.pairplot(df_clean[numeric_cols], diag_kind='kde', corner=True)
# plt.tight_layout() - Removed to avoid UserWarning with PairGrid
plt.savefig(os.path.join(PLOTS_DIR, 'pair_plot.png'))
plt.close()

# Correlation Heatmap if there are 4 or more numeric columns
numeric_df = df_clean.select_dtypes(include=[np.number])
if numeric_df.shape[1] >= 4:
    print("\nGenerating Correlation Heatmap...")
    plt.figure(figsize=(10, 8))
    sns.heatmap(numeric_df.corr(), annot=True, cmap='coolwarm', fmt='.2f')
    plt.title('Correlation Heatmap')
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, 'correlation_heatmap.png'))
    plt.close()

# Count Plot for the Risk Level distribution
if "Risk Level" in df_clean.columns:
    print("\nGenerating Risk Level Distribution Plot...")
    plt.figure(figsize=(6, 4))
    sns.countplot(x='Risk Level', data=df_clean, palette='pastel', hue='Risk Level', legend=False)
    plt.title('Distribution of Risk Level')
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, 'risk_level_distribution.png'))
    plt.close()

print(f"\nEDA Complete. Plots saved to: {PLOTS_DIR}")

# ============================================
# TARGET COLUMN
# ============================================

TARGET_COLUMN = "Risk Level"

# ============================================
# HANDLE MISSING VALUES
# ============================================

print("\nHandling missing values for training...")

# Drop rows where target is missing
if df[TARGET_COLUMN].isnull().any():
    print(f"Dropping {df[TARGET_COLUMN].isnull().sum()} rows with missing target values...")
    df = df.dropna(subset=[TARGET_COLUMN])

# Fill missing numerical values and save medians for prediction time
medians = df.median(numeric_only=True)
df = df.fillna(medians)
# Save medians as a Python dict for better compatibility
joblib.dump(medians.to_dict(), os.path.normpath(MEDIANS_SAVE_PATH))

# ============================================
# LABEL ENCODING
# ============================================

label_encoder = LabelEncoder()
df[TARGET_COLUMN] = label_encoder.fit_transform(df[TARGET_COLUMN])

# ============================================
# FEATURES (X) AND TARGET (y)
# ============================================

X = df.drop(TARGET_COLUMN, axis=1)
y = df[TARGET_COLUMN]

# Save feature names
joblib.dump(X.columns.tolist(), os.path.normpath(FEATURE_NAMES_PATH))

print("\nFeatures Shape:", X.shape)
print("Target Shape:", y.shape)

# ============================================
# TRAIN TEST SPLIT
# ============================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    stratify=y,
    random_state=42
)

# ============================================
# MODELS INITIALIZATION
# ============================================

models = {
    "xgboost": XGBClassifier(
        n_estimators=200,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric='mlogloss',
        random_state=42
    ),
    "random_forest": RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        random_state=42
    ),
    "naive_bayes": GaussianNB()
}

# ============================================
# TRAIN AND EVALUATE MODELS
# ============================================

kfold = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

for name, model in models.items():
    print(f"\n===================================")
    print(f"TRAINING MODEL: {name.upper()}")
    print(f"===================================")

    # Cross Validation
    print(f"Performing 5-Fold Cross Validation for {name}...")
    cv_scores = cross_val_score(model, X_train, y_train, cv=kfold, scoring='accuracy')
    print(f"Average CV Accuracy: {cv_scores.mean() * 100:.2f}%")

    # Training
    print(f"Training {name} on full training set...")
    model.fit(X_train, y_train)

    # Evaluation
    y_pred = model.predict(X_test)
    print(f"\nResults for {name}:")
    evaluate_model(y_test, y_pred)

    # Save Model
    save_path = os.path.normpath(MODEL_PATHS[name])
    joblib.dump(model, save_path)
    print(f"Model saved to {save_path}")

# Save label encoder
joblib.dump(label_encoder, ENCODER_SAVE_PATH)

print("\n===================================")
print("All Models Training & Evaluation Complete")
print("===================================\n")
# ============================================

print("\n===================================")
print("XGBoost Training Pipeline Complete")
print("===================================")

