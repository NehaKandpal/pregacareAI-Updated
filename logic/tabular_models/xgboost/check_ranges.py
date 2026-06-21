
import os
import pandas as pd

# Load dataset
DATA_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../datasets/tabular_dataset/Dataset - Updated.csv")
df = pd.read_csv(DATA_PATH)

# Clean dataset (drop rows with missing target)
TARGET_COL = "Risk Level"
df_clean = df.dropna(subset=[TARGET_COL]).copy()

# Get numeric features and compute min/max
numeric_cols = df_clean.select_dtypes(include=['number']).columns.tolist()
if TARGET_COL in numeric_cols:
    numeric_cols.remove(TARGET_COL)

print("=== Feature Ranges from Training Data ===")
ranges = {}
for col in numeric_cols:
    ranges[col] = {
        "min": df_clean[col].min(),
        "max": df_clean[col].max()
    }
    print(f"{col}: {ranges[col]['min']} to {ranges[col]['max']}")

# Get categorical columns (binary 0/1)
categorical_cols = [col for col in df_clean.columns if col not in numeric_cols and col != TARGET_COL]
print("\n=== Binary/Categorical Features (0 = No, 1 = Yes) ===")
for col in categorical_cols:
    print(f"{col}: {sorted(df_clean[col].unique())}")
