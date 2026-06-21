
import json
import os

notebook_path = "densenet-121.ipynb"

with open(notebook_path, 'r', encoding='utf-8') as f:
    notebook = json.load(f)

all_code = []
for cell in notebook['cells']:
    if cell['cell_type'] == 'code':
        source = ''.join(cell['source'])
        all_code.append(source)

with open("densenet-121_code.py", 'w', encoding='utf-8') as f:
    for i, code in enumerate(all_code):
        f.write(f"\n# --- Cell {i+1} ---\n")
        f.write(code)

print("Extracted code saved to densenet-121_code.py!")
