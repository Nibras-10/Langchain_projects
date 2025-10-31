from pydantic import BaseModel
from typing import Optional


class UserSettings(BaseModel):
    """User settings model"""
    id: Optional[str] = "default_user"
    gemini_api_key: Optional[str] = None
    azure_endpoint: Optional[str] = None
    azure_api_key: Optional[str] = None
    max_results: int = 10
    theme: str = "dark"


class SettingsUpdateRequest(BaseModel):
    """Request to update settings"""
    gemini_api_key: Optional[str] = None
    azure_endpoint: Optional[str] = None
    azure_api_key: Optional[str] = None
    max_results: Optional[int] = None
    theme: Optional[str] = None


class ConnectionTestRequest(BaseModel):
    """Request to test API connections"""
    service: str  # "gemini" or "azure"
    api_key: Optional[str] = None
    endpoint: Optional[str] = None


class ConnectionTestResponse(BaseModel):
    """Response from connection test"""
    success: bool
    message: str
    details: Optional[dict] = None
