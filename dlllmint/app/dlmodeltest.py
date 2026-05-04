import os
os.environ["TF_USE_LEGACY_KERAS"] = "1"
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.efficientnet import preprocess_input
import warnings

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
warnings.filterwarnings("ignore")

# BASE_DIR is dlllmint/app
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# ROOT_DIR is Cocosnucifera (Up two levels)
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))

# Path to the .h5 model 
MODEL_PATH = "/Users/harshaprada/cocofinal/efficientnetb0wf.h5"

class CoconutPredictor:
    def __init__(self, model_path=MODEL_PATH):
        model_path = os.path.normpath(model_path)
        print(f"[INFO] Loading model from {model_path}...")
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"DL Model file not found at {model_path}")
        
        try:
            self.model = load_model(model_path, compile=False)
            print("[INFO] Model loaded successfully.")
        except Exception as e:
            print(f"[ERROR] Could not load model: {e}")
            self.model = None

        self.class_indices = {
            0: 'Bud Root Dropping',
            1: 'Bud Rot',
            2: 'CCI_Caterpillars',
            3: 'Gray Leaf Spot',
            4: 'Healthy Leaves',
            5: 'Leaf Rot',
            6: 'Stem Bleeding',
            7: 'WCLWD_Flaccidity',
            8: 'WCLWD_Yellowing',
            9: 'random',
            10: 'whitefly'
        }

    def predict(self, img_path):
        if self.model is None:
            return {"error": "Model not loaded."}
            
        img_path = os.path.normpath(img_path)
        if not os.path.exists(img_path):
            return {"error": f"Image not found at {img_path}"}
        
        try:
            # Load and preprocess image
            img = image.load_img(img_path, target_size=(224, 224))
            img_array = image.img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0)
            img_array = preprocess_input(img_array)
            
            # Predict
            predictions = self.model.predict(img_array, verbose=0)
            predicted_index = np.argmax(predictions, axis=1)[0]
            confidence = float(np.max(predictions, axis=1)[0])

            predicted_label = self.class_indices[predicted_index]

            if predicted_label == "random":
                predicted_label = "other"
                
            print("\n" + "="*50)
            print(f"  PREDICTION RESULTS")
            print("="*50)
            print(f"  Image      : {os.path.basename(img_path)}")
            print(f"  Prediction : {predicted_label}")
            print(f"  Confidence : {confidence * 100:.2f}%")
            print("="*50 + "\n")
            
            return {
                "disease_name": predicted_label,
                "confidence": confidence,
                "status": "success"
            }
        except Exception as e:
            print(f"[ERROR] Error during prediction: {e}")
            return {"error": f"Error during prediction: {e}"}

if __name__ == "__main__":
    print("\n--- Coconut Disease Predictor ---")
    predictor = CoconutPredictor()
    print("Type 'exit' or 'quit' to stop.")
    
    while True:
        user_input = input("\nEnter the path to an image file: ").strip()
        
        if user_input.lower() in ['exit', 'quit']:
            break
            
        if user_input:
            print(predictor.predict(user_input))