from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum


class MessageType(str, Enum):
    """Message type enumeration"""
    USER = "user"
    AI = "ai"


class ChatMessage(BaseModel):
    """Chat message model"""
    id: Optional[str] = None
    type: MessageType
    content: str
    timestamp: Optional[datetime] = None
    metadata: Optional[dict] = None


class ChatRequest(BaseModel):
    """Request model for chat"""
    message: str
    context: Optional[List[ChatMessage]] = []
    session_id: Optional[str] = None
    paper_id: Optional[str] = None  # Paper to chat about
    paper_context: Optional[dict] = None  # Full paper details for context


class ChatResponse(BaseModel):
    """Response model for chat"""
    message: str
    message_id: str
    timestamp: datetime
    sources: Optional[List[str]] = []


class ChatHistory(BaseModel):
    """Chat history model"""
    session_id: str
    messages: List[ChatMessage]
    created_at: datetime
    updated_at: datetime
