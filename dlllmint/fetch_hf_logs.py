import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()
HF_TOKEN = os.getenv("HF_TOKEN")

headers = {}
if HF_TOKEN:
    headers["Authorization"] = f"Bearer {HF_TOKEN}"

print("Fetching BUILD logs...")
try:
    res = requests.get("https://huggingface.co/api/spaces/ImAkshay33/yolococo/logs/build", headers=headers)
    print(res.text[-2000:])
except Exception as e:
    print("Build log error:", e)

print("\n\nFetching RUN logs...")
try:
    res_run = requests.get("https://huggingface.co/api/spaces/ImAkshay33/yolococo/logs/run", headers=headers)
    print(res_run.text[-2000:])
except Exception as e:
    print("Run log error:", e)
