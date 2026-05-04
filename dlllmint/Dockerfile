# Use official Python image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies needed for OpenCV (used by ultralytics)
RUN apt-get update && apt-get install -y libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements_yolo.txt .
RUN pip install --no-cache-dir -r requirements_yolo.txt

# Copy your app and model
COPY yolo_service.py .
COPY coconut_detector_best.pt .

# Set environment variables for the service
ENV HOST=0.0.0.0
ENV YPORT=7860
ENV YOLO_MODEL_PATH=coconut_detector_best.pt
# Hugging Face exposes port 7860 to the web

# Run the FastAPI server
CMD ["python", "yolo_service.py"]
