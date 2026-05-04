import os
from pathlib import Path
from groq import Groq


def load_model():
    

    api_key = os.environ.get("GROQ_API_KEY")  # <-- Replace with your new key

    if not api_key:
        raise ValueError("Groq API key is missing.")

    client = Groq(api_key=api_key)

    model_config = {
        "client": client,
        "model_name": "meta-llama/llama-4-scout-17b-16e-instruct",
        "rpm_limit": 20,
        "tpm_limit": 30000
    }

    print(f"LLM Engine initialized (Groq: {model_config['model_name']})")
    return model_config


def get_dl_model_path():
    """
    Returns absolute path to EfficientNet model.
    Assumes:
    cocorender/
        models/efficientnetb0wf.h5
        dlllmint/app/this_file.py
    """

    current_file = Path(__file__).resolve()
    root_dir = current_file.parents[2]   # Go up two levels
    model_path = root_dir / "models" / "efficientnetb0wf.h5"

    if not model_path.exists():
        raise FileNotFoundError(f"Model not found at: {model_path}")

    return str(model_path)
