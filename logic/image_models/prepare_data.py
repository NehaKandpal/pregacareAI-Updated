
import os
import pandas as pd

base_dir = os.path.dirname(os.path.abspath(__file__))
image_dataset_path = os.path.join(base_dir, "../../datasets/image_dataset")
working_dir = base_dir  # Save final_labels.csv here

paths = {
    # Use the exact folder names from the list_image_folders.py output
    "fetal_planes": os.path.join(image_dataset_path, "Fetal_Planes_DB_dataset/Fetal_Planes_DB"),
    "heart_4ch_training": os.path.join(image_dataset_path, "Fetal Heart Four-Chamber Ultrasound Dataset/training/images"),
    "heart_4ch_validation": os.path.join(image_dataset_path, "Fetal Heart Four-Chamber Ultrasound Dataset/validation/images"),
    "heart_4ch_testing": os.path.join(image_dataset_path, "Fetal Heart Four-Chamber Ultrasound Dataset/testing/images"),
    "nt_dataset": os.path.join(image_dataset_path, "Fetus Framework Dataset/Dataset for Fetus Framework"),
    "maternal_fetal_planes": os.path.join(image_dataset_path, "Maternal fetal ultrasound planes/dataset"),
}

def get_label(img_path):
    p = img_path.lower()
    
    # -----------------------------
    # FETAL PLANES DB
    # -----------------------------
    if "fetal_planes_db" in p or "fetal_planes_db_dataset" in p:
        if "fetal abdomen" in p:
            return "abdomen"
        if "fetal brain" in p:
            return "brain-hc"
        if "fetal femur" in p:
            return "femur"
        if "fetal thorax" in p:
            return "thorax"
        if "maternal cervix" in p:
            return "cervix"
        return "unknown"
    
    # -----------------------------
    # HEART 4CH
    # -----------------------------
    if "fetal heart four-chamber" in p:
        parent_dir = os.path.basename(os.path.dirname(img_path))
        if parent_dir == "images":
            return "heart-4ch"
    
    # -----------------------------
    # NT DATASET (Fetus Framework)
    # -----------------------------
    if "fetus framework" in p:
        if "/standard" in p or "\\standard" in p:
            return "mid-sagittal-standard"
        if "/non-standard" in p or "\\non-standard" in p:
            return "mid-sagittal-nonstandard"
        return "unknown"
    
    # -----------------------------
    # MATERNAL FETAL ULTRASOUND PLANES
    # -----------------------------
    if "maternal fetal ultrasound" in p:
        if "trans-thalamic" in p or "trans_thalamic" in p:
            return "brain-hc"
        if "trans-ventricular" in p or "trans_ventricular" in p:
            return "brain-ventricular"
        if "trans-cerebellum" in p or "trans_cerebellum" in p:
            return "brain-cerebellum"
        return "unknown"
    
    return "unknown"

# Collect images
all_rows = []
def add_images(root):
    count = 0
    for r, d, f in os.walk(root):
        for file in f:
            if file.lower().endswith((".jpg", ".png", ".jpeg")):
                full_path = os.path.join(r, file)
                label = get_label(full_path)
                if label != "unknown":
                    count += 1
                    all_rows.append([full_path, label])
    return count

for key, path in paths.items():
    print("="*60)
    print(f"Checking: {key} at {path}")
    if os.path.exists(path):
        print(f"Exists! Scanning now...")
        cnt = add_images(path)
        print(f"Found {cnt} labeled images here!")
    else:
        print(f"Directory does NOT exist!")

# Save final_labels.csv
df = pd.DataFrame(all_rows, columns=["image_path", "label"])
csv_path = os.path.join(working_dir, "final_labels.csv")
df.to_csv(csv_path, index=False)

print("\n" + "="*60)
print(f"DONE! Total images saved: {len(df)}")
if len(df) > 0:
    print(df.head())
print("="*60)
