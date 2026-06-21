
import os

base_dir = os.path.dirname(os.path.abspath(__file__))
image_dataset_path = os.path.join(base_dir, "../../datasets/image_dataset")

print("Directories in image_dataset:")
for root, dirs, files in os.walk(image_dataset_path):
    for d in dirs:
        print(os.path.relpath(os.path.join(root, d), image_dataset_path))
