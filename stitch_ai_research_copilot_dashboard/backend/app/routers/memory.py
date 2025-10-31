from fastapi import APIRouter, HTTPException, Query
from app.models.paper import Paper
from app.services.cosmosdb import cosmosdb_service
from typing import List
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/papers", response_model=List[Paper])
async def get_saved_papers(limit: int = Query(default=50, le=100)):
    """Get all saved papers from knowledge memory"""
    try:
        papers = await cosmosdb_service.get_all_papers(limit=limit)
        return papers
    except Exception as e:
        logger.error(f"Error getting saved papers: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/papers", response_model=Paper)
async def save_paper_to_memory(paper: Paper):
    """Save a paper to knowledge memory"""
    try:
        paper_data = paper.dict()
        paper_data['saved_date'] = datetime.utcnow().isoformat()
        
        created_paper = await cosmosdb_service.create_paper(paper_data)
        return created_paper
    except Exception as e:
        logger.error(f"Error saving paper to memory: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/papers/{paper_id}")
async def remove_paper_from_memory(paper_id: str):
    """Remove a paper from knowledge memory"""
    try:
        success = await cosmosdb_service.delete_paper(paper_id)
        if not success:
            raise HTTPException(status_code=404, detail="Paper not found")
        return {"message": "Paper removed from memory successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error removing paper: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_memory_stats():
    """Get knowledge memory statistics"""
    try:
        papers = await cosmosdb_service.get_all_papers(limit=10000)
        
        # Calculate stats
        total_papers = len(papers)
        
        # Get last updated
        last_updated = "Never"
        if papers:
            sorted_papers = sorted(papers, 
                                 key=lambda x: x.get('saved_date', ''), 
                                 reverse=True)
            if sorted_papers:
                last_date = sorted_papers[0].get('saved_date')
                if last_date:
                    # Format date nicely
                    try:
                        dt = datetime.fromisoformat(last_date.replace('Z', '+00:00'))
                        last_updated = dt.strftime("%B %d, %Y at %I:%M %p")
                    except:
                        last_updated = "Recently"
        
        # Topic distribution
        topics = {}
        for paper in papers:
            topic = paper.get('topic', 'Unknown')
            topics[topic] = topics.get(topic, 0) + 1
        
        return {
            "total_papers": total_papers,
            "last_updated": last_updated,
            "topics": topics,
            "recent_papers": papers[:5] if papers else []
        }
    except Exception as e:
        logger.error(f"Error getting memory stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_memory(
    query: str = Query(..., description="Search query"),
    limit: int = Query(default=20, le=100)
):
    """Search within knowledge memory"""
    try:
        papers = await cosmosdb_service.search_papers(query)
        return {
            "papers": papers[:limit],
            "total": len(papers),
            "query": query
        }
    except Exception as e:
        logger.error(f"Error searching memory: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
