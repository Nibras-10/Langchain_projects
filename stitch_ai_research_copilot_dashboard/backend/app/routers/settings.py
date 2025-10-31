from fastapi import APIRouter, HTTPException
from app.models.user import (
    UserSettings, SettingsUpdateRequest,
    ConnectionTestRequest, ConnectionTestResponse
)
from app.services.cosmosdb import cosmosdb_service
from app.services.gemini import gemini_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/", response_model=UserSettings)
async def get_settings(user_id: str = "default_user"):
    """Get user settings"""
    try:
        settings = await cosmosdb_service.get_settings(user_id)
        
        if not settings:
            # Return default settings
            settings = {
                'id': user_id,
                'max_results': 10,
                'theme': 'dark'
            }
        
        return settings
    except Exception as e:
        logger.error(f"Error getting settings: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/", response_model=UserSettings)
async def update_settings(
    request: SettingsUpdateRequest,
    user_id: str = "default_user"
):
    """Update user settings"""
    try:
        # Get current settings
        current_settings = await cosmosdb_service.get_settings(user_id) or {}
        
        # Update only provided fields
        update_data = request.dict(exclude_unset=True)
        current_settings.update(update_data)
        current_settings['id'] = user_id
        
        # Save updated settings
        updated_settings = await cosmosdb_service.update_settings(user_id, current_settings)
        
        # If Gemini API key was updated, reinitialize the service
        if request.gemini_api_key:
            from app.config import settings as app_settings
            app_settings.gemini_api_key = request.gemini_api_key
            gemini_service._initialize_llm()
            logger.info("Gemini service reinitialized with new API key")
        
        return updated_settings
    except Exception as e:
        logger.error(f"Error updating settings: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/test-connection", response_model=ConnectionTestResponse)
async def test_connection(request: ConnectionTestRequest):
    """Test API connection (Gemini or Azure)"""
    try:
        if request.service.lower() == "gemini":
            # Test Gemini connection
            try:
                if not request.api_key or request.api_key == "your_gemini_api_key_here":
                    return ConnectionTestResponse(
                        success=False,
                        message="Please provide a valid Gemini API key",
                        details={"error": "API key not provided"}
                    )
                
                # Try a simple test with the API key
                from langchain_google_genai import ChatGoogleGenerativeAI
                
                test_llm = ChatGoogleGenerativeAI(
                    model="gemini-2.0-flash-exp",
                    google_api_key=request.api_key,
                    temperature=0.7
                )
                
                # Try a simple invocation
                response = await test_llm.ainvoke("Hello")
                
                return ConnectionTestResponse(
                    success=True,
                    message="Successfully connected to Gemini API",
                    details={
                        "model": "gemini-2.0-flash-exp",
                        "status": "active"
                    }
                )
            except Exception as e:
                return ConnectionTestResponse(
                    success=False,
                    message=f"Failed to connect to Gemini API: {str(e)}",
                    details={"error": str(e)}
                )
        
        elif request.service.lower() == "azure":
            # Test Azure CosmosDB connection
            try:
                if not request.api_key or not request.endpoint:
                    return ConnectionTestResponse(
                        success=False,
                        message="Please provide both Azure endpoint and API key",
                        details={"error": "Credentials not provided"}
                    )
                
                from azure.cosmos import CosmosClient
                
                # Try to connect
                client = CosmosClient(request.endpoint, request.api_key)
                
                # List databases to verify connection
                databases = list(client.list_databases())
                
                return ConnectionTestResponse(
                    success=True,
                    message="Successfully connected to Azure CosmosDB",
                    details={
                        "endpoint": request.endpoint,
                        "databases_found": len(databases),
                        "status": "active"
                    }
                )
            except Exception as e:
                return ConnectionTestResponse(
                    success=False,
                    message=f"Failed to connect to Azure CosmosDB: {str(e)}",
                    details={"error": str(e)}
                )
        
        else:
            return ConnectionTestResponse(
                success=False,
                message=f"Unknown service: {request.service}",
                details={"error": "Service must be 'gemini' or 'azure'"}
            )
    
    except Exception as e:
        logger.error(f"Error testing connection: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def get_service_status():
    """Get status of all services"""
    try:
        status = {
            "gemini": {
                "configured": gemini_service.llm is not None,
                "model": settings.model_name if gemini_service.llm else "Not configured",
                "status": "active" if gemini_service.llm else "demo_mode"
            },
            "cosmosdb": {
                "configured": cosmosdb_service.client is not None,
                "database": settings.azure_cosmos_database,
                "status": "active" if cosmosdb_service.client else "mock_storage"
            },
            "environment": settings.environment,
            "debug": settings.debug
        }
        
        return status
    except Exception as e:
        logger.error(f"Error getting service status: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


from app.config import settings
