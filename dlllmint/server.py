"""
CocoCheck AI Backend Server
Environment-aware FastAPI server for coconut disease detection and AI advisory
Works seamlessly in both localhost and production (Render)
"""

import os
import shutil
import uuid
import logging
from typing import List
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Internal logic imports
try:
    from app.dlmodeltest import CoconutPredictor
    from app.model import load_model
    from app.rag import load_knowledge, get_context
    from app.inference import ask_model
except ImportError as e:
    print(f"IMPORT ERROR: {e}. Ensure you are running from the dlllmint directory.")
    raise

# ==================== ENVIRONMENT CONFIGURATION ====================

# Environment mode (development or production)
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

# Server configuration
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", 8000))

# CORS Configuration - Parse allowed origins from environment
ALLOWED_ORIGINS_STR = os.getenv("ALLOWED_ORIGINS", "")
if ALLOWED_ORIGINS_STR:
    # Split by comma and strip whitespace
    ALLOWED_ORIGINS = [origin.strip() for origin in ALLOWED_ORIGINS_STR.split(",") if origin.strip()]
else:
    # Default to localhost for development
    ALLOWED_ORIGINS = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173"
    ]

# In production (Render), automatically add the frontend URL from Render's env variable
if ENVIRONMENT == "production":
    render_frontend_url = os.getenv("RENDER_FRONTEND_URL", "")
    if render_frontend_url and render_frontend_url not in ALLOWED_ORIGINS:
        ALLOWED_ORIGINS.append(render_frontend_url)

# Logging Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("CocoCheckServer")

# Log startup configuration
logger.info("=" * 60)
logger.info("CocoCheck AI Backend Server - Starting")
logger.info("=" * 60)
logger.info(f"Environment: {ENVIRONMENT}")
logger.info(f"Host: {HOST}")
logger.info(f"Port: {PORT}")
logger.info(f"Allowed CORS Origins: {ALLOWED_ORIGINS}")
logger.info("=" * 60)

# ==================== FASTAPI APPLICATION ====================

app = FastAPI(
    title="CocoCheck AI API",
    version="4.0.0",
    description="Bilingual coconut disease detection and AI advisory system"
)

# CORS Middleware - Environment-aware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,  # Dynamic based on environment
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# ==================== GLOBAL STATE ====================

# Global instances (initialized on startup)
predictor = None
kb = None
llm_config = None

# ==================== REQUEST MODELS ====================

class ChatRequest(BaseModel):
    disease_name: str
    question: str
    language: str

# ==================== STARTUP EVENT ====================

@app.on_event("startup")
async def startup_event():
    """Initialize AI models and knowledge base on server startup"""
    global predictor, kb, llm_config
    
    try:
        logger.info("Initializing CocoCheck AI components...")
        
        # Load Deep Learning model
        logger.info("Loading coconut disease detection model...")
        predictor = CoconutPredictor()
        logger.info("✓ Disease detection model loaded")
        
        # Load knowledge base (from data/diseases.json)
        logger.info("Loading knowledge base from data/diseases.json...")
        kb = load_knowledge()
        logger.info("✓ Knowledge base loaded")
        
        # Load LLM configuration
        logger.info("Loading LLM configuration...")
        llm_config = load_model()
        logger.info("✓ LLM configuration loaded")
        
        logger.info("=" * 60)
        logger.info("✓ CocoCheck AI System Ready")
        logger.info("=" * 60)
        
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"CRITICAL STARTUP ERROR: {e}")
        logger.error("=" * 60)
        # Don't raise - allow server to start even if components fail
        # This helps with debugging

# ==================== HEALTH & INFO ENDPOINTS ====================

@app.get("/")
def read_root():
    """Root endpoint - API information"""
    return {
        "service": "CocoCheck AI API",
        "version": "4.0.0",
        "status": "online",
        "environment": ENVIRONMENT,
        "endpoints": {
            "health": "GET /health - System health check",
            "predict": "POST /predict - Disease detection from leaf image",
            "chat": "POST /chat - AI advisor consultation"
        },
        "documentation": "/docs"
    }

@app.get("/health")
def health_check():
    """Health check endpoint - Verify system readiness"""
    return {
        "status": "healthy" if predictor and kb and llm_config else "initializing",
        "environment": ENVIRONMENT,
        "version": "4.0.0",
        "components": {
            "disease_detector": predictor is not None,
            "knowledge_base": kb is not None,
            "llm_engine": llm_config is not None
        },
        "allowed_origins": ALLOWED_ORIGINS,
        "port": PORT
    }

@app.get("/predict")
def predict_info():
    """Information endpoint for /predict"""
    return {
        "endpoint": "/predict",
        "method": "POST",
        "description": "Upload a coconut leaf image for disease detection",
        "required": "Image file (JPG, PNG)",
        "returns": "Disease prediction with confidence"
    }

@app.get("/chat")
def chat_info():
    """Information endpoint for /chat"""
    return {
        "endpoint": "/chat",
        "method": "POST",
        "description": "Ask AI advisor about detected disease",
        "required": {
            "disease_name": "Name of detected disease",
            "question": "Your question",
            "language": "en or ta"
        },
        "returns": "AI-generated advice"
    }

# ==================== CORE API ENDPOINTS ====================

@app.post("/predict")
async def predict_disease(file: UploadFile = File(...)):
    """
    Disease Prediction Endpoint
    Accepts a coconut leaf image and returns disease diagnosis
    """
    
    # Check if predictor is ready
    if not predictor:
        logger.error("Predict called but model not initialized")
        raise HTTPException(
            status_code=503, 
            detail="AI Model is still initializing. Please try again in a moment."
        )
    
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload an image (JPG, PNG)."
        )
    
    # Generate temporary filename
    temp_filename = f"temp_{uuid.uuid4()}.jpg"
    
    try:
        # Save uploaded file temporarily
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Processing image: {file.filename}")
        
        # Run prediction
        result = predictor.predict(temp_filename)
        
        logger.info(f"Prediction result: {result}")
        return result
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )
    
    finally:
        # Clean up temporary file
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

@app.post("/chat")
async def chat_advisor(request: ChatRequest):
    """
    AI Advisor Chat Endpoint
    Provides expert advice about detected coconut diseases
    """
    
    # Check if chat engine is ready
    if not llm_config or not kb:
        logger.error("Chat called but LLM not initialized")
        raise HTTPException(
            status_code=503,
            detail="Chat engine is offline. Please try again in a moment."
        )
    
    try:
        logger.info(f"Chat request - Disease: {request.disease_name}, Lang: {request.language}")
        
        # Retrieve relevant context from knowledge base
        context = get_context(kb, request.disease_name, request.language)
        
        # Generate AI response
        answer = await ask_model(
            llm_config,
            request.language,
            request.disease_name,
            context,
            request.question
        )
        
        logger.info("Chat response generated successfully")
        return {"answer": answer}
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(
            status_code=500,
            detail="AI advisor is temporarily unavailable. Please try again."
        )

# ==================== SERVER ENTRY POINT ====================

if __name__ == "__main__":
    import uvicorn
    
    # Use environment variables or defaults
    uvicorn.run(
        app,
        host=HOST,
        port=PORT,
        log_level=LOG_LEVEL.lower()
    )