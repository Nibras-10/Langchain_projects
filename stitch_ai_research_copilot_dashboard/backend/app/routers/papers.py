from fastapi import APIRouter, HTTPException, Query
from app.models.paper import (
    Paper, PaperSearchRequest, PaperSearchResponse, SavePaperRequest
)
from app.services.cosmosdb import cosmosdb_service
from app.services.langgraph_workflows import research_workflow
from app.services.arxiv_service import arxiv_service
from typing import List, Optional
from datetime import datetime
import arxiv
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/", response_model=List[Paper])
async def get_all_papers(limit: int = Query(default=50, le=100)):
    """Get all saved papers"""
    try:
        papers = await cosmosdb_service.get_all_papers(limit=limit)
        return papers
    except Exception as e:
        logger.error(f"Error getting papers: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search", response_model=PaperSearchResponse)
async def search_papers(
    query: Optional[str] = Query(None, description="Search query"),
    topic: Optional[str] = Query(None, description="Filter by topic"),
    max_results: int = Query(default=10, le=50)
):
    """Search for research papers on arXiv"""
    try:
        # Build arXiv query - need at least one of query or topic
        if not query and not topic:
            return PaperSearchResponse(papers=[], total=0, query="")
        
        if query and topic:
            # Both query and topic
            arxiv_query = f"{query} AND cat:{topic}"
        elif topic:
            # Only topic, no query
            arxiv_query = f"cat:{topic}"
        else:
            # Only query, no topic
            arxiv_query = query
        
        # Search arXiv
        papers_data = await arxiv_service.search_papers(
            query=arxiv_query,
            max_results=max_results
        )
        
        # Convert to Paper models
        papers = []
        for data in papers_data:
            paper = Paper(
                id=data["id"],
                title=data["title"],
                authors=data["authors"],
                abstract=data["abstract"],
                url=data["url"],
                pdf_url=data.get("pdf_url"),
                published_date=data.get("published"),
                year=data.get("year"),
                citations=0,  # arXiv doesn't provide citation count
                topics=data.get("categories", []),
                is_saved=False
            )
            papers.append(paper)
        
        return PaperSearchResponse(
            papers=papers,
            total=len(papers),
            query=query
        )
    except Exception as e:
        logger.error(f"Error searching papers: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{paper_id}", response_model=Paper)
async def get_paper(paper_id: str):
    """Get a specific paper by arXiv ID or from saved papers"""
    try:
        # First check if it's in saved papers
        paper = await cosmosdb_service.get_paper(paper_id)
        if paper:
            return paper
        
        # If not saved, fetch from arXiv
        paper_data = await arxiv_service.get_paper_by_id(paper_id)
        if not paper_data:
            raise HTTPException(status_code=404, detail="Paper not found")
        
        return Paper(
            id=paper_data["id"],
            title=paper_data["title"],
            authors=paper_data["authors"],
            abstract=paper_data["abstract"],
            url=paper_data["url"],
            pdf_url=paper_data.get("pdf_url"),
            published_date=paper_data.get("published"),
            year=paper_data.get("year"),
            citations=0,
            topics=paper_data.get("categories", []),
            is_saved=False
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting paper: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=Paper)
async def create_paper(paper: Paper):
    """Save a new paper"""
    try:
        paper_data = paper.dict()
        created_paper = await cosmosdb_service.create_paper(paper_data)
        return created_paper
    except Exception as e:
        logger.error(f"Error creating paper: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/save", response_model=Paper)
async def save_paper(request: SavePaperRequest):
    """Save a paper to knowledge memory"""
    try:
        paper_data = request.paper.dict()
        if request.notes:
            paper_data['notes'] = request.notes
        paper_data['saved_at'] = datetime.utcnow().isoformat()
        paper_data['is_saved'] = True
        
        created_paper = await cosmosdb_service.create_paper(paper_data)
        return created_paper
    except Exception as e:
        logger.error(f"Error saving paper: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{paper_id}")
async def delete_paper(paper_id: str):
    """Delete a paper"""
    try:
        success = await cosmosdb_service.delete_paper(paper_id)
        if not success:
            raise HTTPException(status_code=404, detail="Paper not found")
        return {"message": "Paper deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting paper: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/research")
async def conduct_research(request: PaperSearchRequest):
    """
    Conduct comprehensive research using LangGraph workflow
    This searches arXiv, analyzes papers, and generates insights
    """
    try:
        # Search arXiv first
        papers_data = await arxiv_service.search_papers(
            query=request.query,
            max_results=request.max_results or 10
        )
        
        # Run through LangGraph workflow for analysis
        result = await research_workflow.run(request.query)
        
        if result.get('error'):
            raise HTTPException(status_code=500, detail=result['error'])
        
        # Combine arXiv results with analysis
        return {
            "query": result['query'],
            "papers": papers_data[:10],
            "summary": result.get('summary', 'No summary generated'),
            "insights": result.get('insights', 'No insights generated')
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error conducting research: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories/")
async def get_categories():
    """Get popular arXiv categories"""
    return {
        "categories": [
            {"id": "cs.AI", "code": "cs.AI", "name": "Artificial Intelligence"},
            {"id": "cs.LG", "code": "cs.LG", "name": "Machine Learning"},
            {"id": "cs.CL", "code": "cs.CL", "name": "Computation and Language (NLP)"},
            {"id": "cs.CV", "code": "cs.CV", "name": "Computer Vision and Pattern Recognition"},
            {"id": "cs.NE", "code": "cs.NE", "name": "Neural and Evolutionary Computing"},
            {"id": "stat.ML", "code": "stat.ML", "name": "Machine Learning (Statistics)"},
            {"id": "cs.RO", "code": "cs.RO", "name": "Robotics"},
            {"id": "cs.CR", "code": "cs.CR", "name": "Cryptography and Security"},
            {"id": "cs.DS", "code": "cs.DS", "name": "Data Structures and Algorithms"},
            {"id": "cs.IR", "code": "cs.IR", "name": "Information Retrieval"},
            {"id": "cs.HC", "code": "cs.HC", "name": "Human-Computer Interaction"},
            {"id": "cs.SE", "code": "cs.SE", "name": "Software Engineering"},
        ]
    }


@router.get("/trending/")
async def get_trending_papers(
    category: Optional[str] = Query(None, description="Filter by category (e.g., cs.AI)"),
    days: int = Query(7, ge=1, le=30, description="Papers from last N days"),
    max_results: int = Query(20, ge=1, le=50)
):
    """Get recently published papers (trending)"""
    try:
        # Build query for recent papers
        if category:
            query = f"cat:{category}"
        else:
            # Default to popular AI/ML categories
            query = "cat:cs.AI OR cat:cs.LG OR cat:cs.CL OR cat:cs.CV"
        
        # Search with recent sort
        papers_data = await arxiv_service.search_papers(
            query=query,
            max_results=max_results,
            sort_by=arxiv.SortCriterion.SubmittedDate,
            sort_order=arxiv.SortOrder.Descending
        )
        
        # Convert to Paper models
        papers = []
        for data in papers_data:
            paper = Paper(
                id=data["id"],
                title=data["title"],
                authors=data["authors"],
                abstract=data["abstract"],
                url=data["url"],
                pdf_url=data.get("pdf_url"),
                published_date=data.get("published"),
                year=data.get("year"),
                citations=0,
                topics=data.get("categories", []),
                is_saved=False
            )
            papers.append(paper)
        
        return {
            "papers": papers,
            "total": len(papers),
            "category": category,
            "days": days
        }
        
    except Exception as e:
        logger.error(f"Error fetching trending papers: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/author/{author_name}")
async def search_by_author(
    author_name: str,
    max_results: int = Query(10, ge=1, le=50)
):
    """Search papers by author name"""
    try:
        papers_data = await arxiv_service.search_by_author(
            author_name=author_name,
            max_results=max_results
        )
        
        # Convert to Paper models
        papers = []
        for data in papers_data:
            paper = Paper(
                id=data["id"],
                title=data["title"],
                authors=data["authors"],
                abstract=data["abstract"],
                url=data["url"],
                pdf_url=data.get("pdf_url"),
                published_date=data.get("published"),
                year=data.get("year"),
                citations=0,
                topics=data.get("categories", []),
                is_saved=False
            )
            papers.append(paper)
        
        return {
            "papers": papers,
            "total": len(papers),
            "author": author_name
        }
        
    except Exception as e:
        logger.error(f"Error searching by author: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
