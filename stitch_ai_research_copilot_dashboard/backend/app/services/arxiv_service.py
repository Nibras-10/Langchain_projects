import arxiv
from typing import List, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class ArxivService:
    """Service for fetching papers from arXiv"""
    
    def __init__(self):
        self.client = arxiv.Client()
    
    async def search_papers(
        self,
        query: str,
        max_results: int = 10,
        sort_by: arxiv.SortCriterion = arxiv.SortCriterion.Relevance,
        sort_order: arxiv.SortOrder = arxiv.SortOrder.Descending
    ) -> List[dict]:
        """
        Search arXiv for papers matching the query
        
        Args:
            query: Search query (can use arXiv query syntax)
            max_results: Maximum number of results to return
            sort_by: How to sort results (Relevance, LastUpdatedDate, SubmittedDate)
            sort_order: Ascending or Descending
        
        Returns:
            List of paper dictionaries
        """
        try:
            search = arxiv.Search(
                query=query,
                max_results=max_results,
                sort_by=sort_by,
                sort_order=sort_order
            )
            
            papers = []
            for result in self.client.results(search):
                paper = {
                    "id": result.entry_id.split("/")[-1],  # Extract arXiv ID
                    "title": result.title,
                    "authors": [author.name for author in result.authors],
                    "abstract": result.summary,
                    "url": result.entry_id,
                    "pdf_url": result.pdf_url,
                    "published": result.published.isoformat() if result.published else None,
                    "updated": result.updated.isoformat() if result.updated else None,
                    "year": result.published.year if result.published else None,
                    "categories": result.categories,
                    "primary_category": result.primary_category,
                    "doi": result.doi,
                    "journal_ref": result.journal_ref,
                    "comment": result.comment,
                }
                papers.append(paper)
            
            logger.info(f"Found {len(papers)} papers for query: {query}")
            return papers
            
        except Exception as e:
            logger.error(f"Error searching arXiv: {str(e)}")
            raise
    
    async def get_paper_by_id(self, arxiv_id: str) -> Optional[dict]:
        """
        Get a specific paper by its arXiv ID
        
        Args:
            arxiv_id: arXiv ID (e.g., "2301.00001" or "cs/0001001")
        
        Returns:
            Paper dictionary or None if not found
        """
        try:
            search = arxiv.Search(id_list=[arxiv_id])
            result = next(self.client.results(search), None)
            
            if not result:
                return None
            
            return {
                "id": result.entry_id.split("/")[-1],
                "title": result.title,
                "authors": [author.name for author in result.authors],
                "abstract": result.summary,
                "url": result.entry_id,
                "pdf_url": result.pdf_url,
                "published": result.published.isoformat() if result.published else None,
                "updated": result.updated.isoformat() if result.updated else None,
                "year": result.published.year if result.published else None,
                "categories": result.categories,
                "primary_category": result.primary_category,
                "doi": result.doi,
                "journal_ref": result.journal_ref,
                "comment": result.comment,
            }
            
        except Exception as e:
            logger.error(f"Error fetching paper {arxiv_id}: {str(e)}")
            raise
    
    async def search_by_category(
        self,
        category: str,
        max_results: int = 10
    ) -> List[dict]:
        """
        Search papers by arXiv category
        
        Args:
            category: Category code (e.g., "cs.AI", "cs.LG", "physics.gen-ph")
            max_results: Maximum number of results
        
        Returns:
            List of paper dictionaries
        """
        query = f"cat:{category}"
        return await self.search_papers(query, max_results)
    
    async def search_by_author(
        self,
        author_name: str,
        max_results: int = 10
    ) -> List[dict]:
        """
        Search papers by author name
        
        Args:
            author_name: Author's name
            max_results: Maximum number of results
        
        Returns:
            List of paper dictionaries
        """
        query = f"au:{author_name}"
        return await self.search_papers(query, max_results)


# Singleton instance
arxiv_service = ArxivService()
