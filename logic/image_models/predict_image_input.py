
import os
import shutil
from datetime import datetime

def main():
    print("="*60)
    print("                  PREGNANCY IMAGE UPLOADER                  ")
    print("="*60)
    
    # Create the collected_img_dataset directory
    base_dir = os.path.dirname(os.path.abspath(__file__))
    collected_img_dir = os.path.join(base_dir, "../../datasets/collected_img_dataset")
    os.makedirs(collected_img_dir, exist_ok=True)
    
    # Let user enter the path to the image(s)
    print("\nPlease enter the full path to your image file:")
    img_path_input = input("Image path: ").strip()
    
    # Remove quotes if user added any
    img_path_input = img_path_input.replace('"', '').replace("'", "")
    
    if not os.path.exists(img_path_input):
        print("\n[ERROR] File not found! Please check the path!")
        return
    
    if not os.path.isfile(img_path_input):
        print("\n[ERROR] That's not a valid file! Please enter a file path!")
        return
    
    # Generate a unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_ext = os.path.splitext(img_path_input)[1]
    new_filename = f"uploaded_img_{timestamp}{file_ext}"
    save_path = os.path.join(collected_img_dir, new_filename)
    
    # Copy the file
    try:
        shutil.copy(img_path_input, save_path)
        print(f"\n[OK] Image saved successfully to {save_path}")
        
        # Optional: Ask user for a label
        print("\nOptional: Would you like to add a label for this image?")
        label_input = input("Enter label (or press Enter to skip): ").strip()
        
        if label_input:
            # Save label to a text file or CSV
            label_filename = f"{os.path.splitext(new_filename)[0]}_label.txt"
            with open(os.path.join(collected_img_dir, label_filename), 'w') as f:
                f.write(label_input)
            print(f"[OK] Label saved to {label_filename}")
            
    except Exception as e:
        print(f"\n[ERROR] Could not save image: {e}")

if __name__ == "__main__":
    main()
