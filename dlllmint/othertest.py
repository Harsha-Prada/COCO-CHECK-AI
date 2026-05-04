"""
othertest.py — Per-class confidence diagnostic for EfficientNetB0
Runs every image in Testimages/ through the model and prints
the softmax probability for each class, so you can see
how confident the model is about each category.

Run from: c:\dev\cocorender\dlllmint\
    python othertest.py
"""

import os
import sys
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.efficientnet import preprocess_input

# ==================== PATHS ====================

BASE_DIR   = os.path.dirname(os.path.abspath(__file__))          # dlllmint/
ROOT_DIR   = os.path.abspath(os.path.join(BASE_DIR, ".."))       # cocorender/
MODEL_PATH = os.path.join(ROOT_DIR, "models", "efficientnetb0_.h5")
IMAGES_DIR = os.path.join(ROOT_DIR, "Testimages")

# ==================== CLASS MAP ====================
# Index 9 is "random" inside the .h5 — mapped to "other" at inference time

CLASS_INDICES = {
    0: "Bud Root Dropping",
    1: "Bud Rot",
    2: "CCI_Caterpillars",
    3: "Gray Leaf Spot",
    4: "Healthy Leaves",
    5: "Leaf Rot",
    6: "Stem Bleeding",
    7: "WCLWD_Flaccidity",
    8: "WCLWD_Yellowing",
    9: "other (trained as 'random')",
}

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

# ==================== LOAD MODEL ====================

def load_efficientnet(model_path: str):
    if not os.path.exists(model_path):
        print(f"[ERROR] Model not found at: {model_path}")
        sys.exit(1)
    print(f"Loading model from: {model_path}\n")
    return load_model(model_path, compile=False)


# ==================== INFERENCE ====================

def predict_all_classes(model, img_path: str) -> dict:
    """Returns softmax probabilities for every class."""
    img     = image.load_img(img_path, target_size=(224, 224))
    arr     = image.img_to_array(img)
    arr     = np.expand_dims(arr, axis=0)
    arr     = preprocess_input(arr)
    probs   = model.predict(arr, verbose=0)[0]          # shape: (num_classes,)
    return {CLASS_INDICES[i]: float(probs[i]) for i in range(len(probs))}


# ==================== MAIN ====================

def main():
    model = load_efficientnet(MODEL_PATH)

    image_files = sorted([
        f for f in os.listdir(IMAGES_DIR)
        if os.path.splitext(f)[1].lower() in SUPPORTED_EXTS
    ])

    if not image_files:
        print(f"[WARN] No supported images found in {IMAGES_DIR}")
        return

    print(f"Found {len(image_files)} image(s) in Testimages/\n")
    print("=" * 65)

    for fname in image_files:
        img_path = os.path.join(IMAGES_DIR, fname)
        print(f"\n📷  {fname}")
        print("-" * 65)

        confidences = predict_all_classes(model, img_path)

        # Sort by confidence descending for easier reading
        sorted_conf = sorted(confidences.items(), key=lambda x: x[1], reverse=True)

        top_label, top_prob = sorted_conf[0]
        display_label = top_label.split(" (")[0]  # strip training note for top label
        if display_label == "other":
            display_label = "other"

        for label, prob in sorted_conf:
            bar    = "█" * int(prob * 40)
            marker = " ◀ TOP" if label == top_label else ""
            print(f"  {label:<35} {prob:6.2%}  {bar}{marker}")

        print(f"\n  ➜ Predicted: '{display_label}'  ({top_prob:.2%} confidence)")
        print("=" * 65)


if __name__ == "__main__":
    main()
