from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import papers, chat, memory, settings
from app.config import settings as app_settings
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="AI Research Copilot API",
    description="Backend API for AI Research Copilot with LangChain, LangGraph, Gemini 2.5, and Azure CosmosDB",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[app_settings.frontend_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(papers.router, prefix="/api/papers", tags=["Papers"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(memory.router, prefix="/api/memory", tags=["Memory"])
app.include_router(settings.router, prefix="/api/settings", tags=["Settings"])


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AI Research Copilot API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "endpoints": {
            "papers": "/api/papers",
            "chat": "/api/chat",
            "memory": "/api/memory",
            "settings": "/api/settings"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    from app.services.gemini import gemini_service
    from app.services.cosmosdb import cosmosdb_service
    
    return {
        "status": "healthy",
        "services": {
            "gemini": "active" if gemini_service.llm else "demo_mode",
            "cosmosdb": "active" if cosmosdb_service.client else "mock_storage"
        },
        "environment": app_settings.environment
    }


@app.on_event("startup")
async def startup_event():
    """Startup event"""
    logger.info("=" * 60)
    logger.info("AI Research Copilot API Starting...")
    logger.info("=" * 60)
    logger.info(f"Environment: {app_settings.environment}")
    logger.info(f"Debug Mode: {app_settings.debug}")
    logger.info(f"Frontend URL: {app_settings.frontend_url}")
    
    from app.services.gemini import gemini_service
    from app.services.cosmosdb import cosmosdb_service
    
    if gemini_service.llm:
        logger.info("✓ Gemini AI: ACTIVE")
    else:
        logger.warning("⚠ Gemini AI: DEMO MODE (Configure API key in .env)")
    
    if cosmosdb_service.client:
        logger.info("✓ Azure CosmosDB: ACTIVE")
    else:
        logger.warning("⚠ Azure CosmosDB: MOCK STORAGE (Configure credentials in .env)")
    
    logger.info("=" * 60)
    logger.info("API Documentation: http://localhost:8000/docs")
    logger.info("=" * 60)


@app.on_event("shutdown")
async def shutdown_event():
    """Shutdown event"""
    logger.info("AI Research Copilot API Shutting down...")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=app_settings.host,
        port=app_settings.port,
        reload=app_settings.debug
    )
