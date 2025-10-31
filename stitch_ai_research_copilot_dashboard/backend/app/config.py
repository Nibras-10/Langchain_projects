from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Gemini API
    gemini_api_key: str = "your_gemini_api_key_here"
    google_api_key: Optional[str] = None  # Alternative name for gemini_api_key
    model_name: str = "gemini-2.0-flash-exp"
    max_tokens: int = 2048
    temperature: float = 0.7
    
    # Azure CosmosDB
    azure_cosmos_endpoint: str = "https://your-account.documents.azure.com:443/"
    azure_cosmos_key: str = "your_cosmos_key_here"
    azure_cosmos_database: str = "ai_research_copilot"
    azure_cosmos_container_papers: str = "papers"
    azure_cosmos_container_chat: str = "chat_history"
    azure_cosmos_container_settings: str = "user_settings"
    
    # Server
    port: int = 8000
    host: str = "0.0.0.0"
    environment: str = "development"
    debug: bool = True
    
    # CORS
    frontend_url: str = "http://localhost:3000"
    
    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": False,
        "extra": "ignore"  # Ignore extra fields from .env
    }


# Global settings instance
settings = Settings()
