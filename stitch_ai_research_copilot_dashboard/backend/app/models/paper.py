from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class Paper(BaseModel):
    """Research paper model"""
    id: Optional[str] = None
    title: str
    authors: List[str]  # Changed from str to List[str]
    year: Optional[int] = None  # Changed from str to int
    topics: List[str] = []  # Changed from 'topic' to 'topics' and made it a list
    citations: int = 0  # Changed from Optional[str] to int
    summary: Optional[str] = None
    abstract: Optional[str] = None
    url: Optional[str] = None
    pdf_url: Optional[str] = None
    keywords: Optional[List[str]] = []
    published_date: Optional[str] = None  # Added for arXiv published date
    is_saved: bool = False  # Added for frontend saved state
    saved_date: Optional[datetime] = None
    notes: Optional[str] = None


class PaperSearchRequest(BaseModel):
    """Request model for paper search"""
    query: str
    topic: Optional[str] = None
    max_results: Optional[int] = 10


class PaperSearchResponse(BaseModel):
    """Response model for paper search"""
    papers: List[Paper]
    total: int
    query: str


class SavePaperRequest(BaseModel):
    """Request to save a paper to memory"""
    paper: Paper
    notes: Optional[str] = None
