import os
import sys

# 1. FIX TERMINAL ENCODING (Crucial for Tamil support in Windows PowerShell/CMD)
if sys.platform == "win32":
    import codecs
    # Force output and error streams to use UTF-8
    sys.stdout = codecs.getwriter("utf-8")(sys.stdout.detach())
    sys.stderr = codecs.getwriter("utf-8")(sys.stderr.detach())

# Internal imports from the /app directory
from app.rag import load_knowledge, get_context
from app.model import load_model
from app.inference import ask_model
# Import the DL logic from the root folder
from app.dlmodeltest import CoconutPredictor

def run_integrated_session():
    print("--- Coconut AI System: Integrated Workflow ---")
    
    # Configuration Paths
    kb_path = os.path.join("data", "diseases.json")
    log_file = "output.txt"
    # Point to a test image in the root project folder
    test_image_path = os.path.join("..", "Testimages", "pic1.jpg") 

    # --- INITIALIZATION ---
    try:
        print("Initializing DL Model (EfficientNet)...")
        predictor = CoconutPredictor()
        
        print("Initializing Knowledge Base & LLM (Gemma)...")
        kb = load_knowledge(kb_path)
        llm = load_model()
        print("✓ All systems initialized successfully.\n")
    except Exception as e:
        print(f"✗ Initialization Failed: {e}")
        return

    # --- PHASE 1: MODEL DECIDES ---
    # In a UI environment, this is triggered by the 'Upload' action
    print(f"--- Phase 1: Analyzing Image [{os.path.basename(test_image_path)}] ---")
    prediction_result = predictor.predict(test_image_path)
    
    if prediction_result.get("status") != "success":
        print(f"✗ Detection Failed: {prediction_result.get('error')}")
        return

    # Extracting only the disease name string (The Core Design Philosophy)
    detected_disease = prediction_result["disease_name"]
    print(f"✓ Predicted Disease: {detected_disease}\n")

    # --- PHASE 2: CHATBOT EXPLAINS ---
    # UI-controlled language state
    language = "en"  # Toggle to 'ta' for Tamil
    
    # Retrieve specific context from RAG based on model output
    context = get_context(kb, detected_disease, language)
    
    if not context:
        print(f"✗ Error: No advisory data found for '{detected_disease}' in {language}.")
        return

    print(f"--- Phase 2: Chat Session Started ({language.upper()}) ---")
    print(f"Information loaded for: {detected_disease}")
    print("Type 'exit' to quit.")

    # Reset/Create the session log
    with open(log_file, "w", encoding="utf-8") as f:
        f.write(f"INTEGRATED SESSION LOG\n")
        f.write(f"Detected: {detected_disease}\n")
        f.write("-" * 30 + "\n")

    # --- INTERACTION LOOP ---
    while True:
        user_prompt = "User: " if language == "en" else "பயனர்: "
        try:
            user_input = input(f"\n{user_prompt}")
        except EOFError:
            break
        
        if user_input.lower() in ["exit", "quit", "வெளியேறு"]:
            print("Session ended.")
            break

        # Generate response using the stateless inference module
        answer = ask_model(
            llm, 
            language, 
            detected_disease, 
            context, 
            user_input
        )
        
        # Display response
        ai_label = "AI Assistant" if language == "en" else "AI உதவியாளர்"
        print(f"\n{ai_label}: {answer}")

        # Persistent session logging
        try:
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(f"{user_prompt}{user_input}\n")
                f.write(f"{ai_label}: {answer}\n\n")
        except Exception as e:
            print(f"Error writing to log: {e}")

if __name__ == "__main__":
    run_integrated_session()