from azure.cosmos import CosmosClient, PartitionKey, exceptions
from app.config import settings
from typing import List, Dict, Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)


class CosmosDBService:
    """Service for interacting with Azure CosmosDB"""
    
    def __init__(self):
        self.endpoint = settings.azure_cosmos_endpoint
        self.key = settings.azure_cosmos_key
        self.database_name = settings.azure_cosmos_database
        self.client = None
        self.database = None
        self.containers = {}
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize CosmosDB client and database"""
        try:
            if (self.key and self.key != "your_cosmos_key_here" and 
                self.endpoint and "your-account" not in self.endpoint):
                
                self.client = CosmosClient(self.endpoint, self.key)
                
                # Create database if it doesn't exist
                self.database = self.client.create_database_if_not_exists(
                    id=self.database_name
                )
                
                # Initialize containers
                self._initialize_containers()
                logger.info("CosmosDB client initialized successfully")
            else:
                logger.warning("CosmosDB credentials not configured. Using in-memory storage.")
                self._use_mock_storage()
        except Exception as e:
            logger.error(f"Failed to initialize CosmosDB: {str(e)}")
            self._use_mock_storage()
    
    def _initialize_containers(self):
        """Create containers if they don't exist"""
        containers_config = {
            'papers': settings.azure_cosmos_container_papers,
            'chat': settings.azure_cosmos_container_chat,
            'settings': settings.azure_cosmos_container_settings,
        }
        
        for key, container_name in containers_config.items():
            try:
                container = self.database.create_container_if_not_exists(
                    id=container_name,
                    partition_key=PartitionKey(path="/id"),
                    offer_throughput=400
                )
                self.containers[key] = container
                logger.info(f"Container '{container_name}' ready")
            except Exception as e:
                logger.error(f"Failed to create container '{container_name}': {str(e)}")
    
    def _use_mock_storage(self):
        """Use in-memory storage when CosmosDB is not available"""
        self.mock_storage = {
            'papers': {},
            'chat': {},
            'settings': {}
        }
        logger.info("Using in-memory mock storage")
    
    # ========== Papers Operations ==========
    
    async def create_paper(self, paper_data: Dict) -> Dict:
        """Create a new paper document"""
        try:
            if not self.client:
                return self._mock_create('papers', paper_data)
            
            paper_data['id'] = paper_data.get('id') or str(uuid.uuid4())
            paper_data['saved_date'] = datetime.utcnow().isoformat()
            
            container = self.containers.get('papers')
            created_item = container.create_item(body=paper_data)
            return created_item
        except Exception as e:
            logger.error(f"Error creating paper: {str(e)}")
            raise
    
    async def get_paper(self, paper_id: str) -> Optional[Dict]:
        """Get a paper by ID"""
        try:
            if not self.client:
                return self._mock_get('papers', paper_id)
            
            container = self.containers.get('papers')
            return container.read_item(item=paper_id, partition_key=paper_id)
        except exceptions.CosmosResourceNotFoundError:
            return None
        except Exception as e:
            logger.error(f"Error getting paper: {str(e)}")
            return None
    
    async def get_all_papers(self, limit: int = 100) -> List[Dict]:
        """Get all papers"""
        try:
            if not self.client:
                return list(self.mock_storage['papers'].values())[:limit]
            
            container = self.containers.get('papers')
            query = f"SELECT TOP {limit} * FROM c ORDER BY c.saved_date DESC"
            items = list(container.query_items(query=query, enable_cross_partition_query=True))
            return items
        except Exception as e:
            logger.error(f"Error getting papers: {str(e)}")
            return []
    
    async def search_papers(self, query: str, topic: Optional[str] = None) -> List[Dict]:
        """Search papers by query and optional topic"""
        try:
            if not self.client:
                return self._mock_search_papers(query, topic)
            
            container = self.containers.get('papers')
            
            # Build query
            sql_query = "SELECT * FROM c WHERE "
            conditions = []
            
            if query:
                conditions.append(f"CONTAINS(LOWER(c.title), '{query.lower()}') OR CONTAINS(LOWER(c.summary), '{query.lower()}')")
            
            if topic:
                conditions.append(f"CONTAINS(LOWER(c.topic), '{topic.lower()}')")
            
            sql_query += " AND ".join(conditions) if conditions else "1=1"
            
            items = list(container.query_items(query=sql_query, enable_cross_partition_query=True))
            return items
        except Exception as e:
            logger.error(f"Error searching papers: {str(e)}")
            return []
    
    async def delete_paper(self, paper_id: str) -> bool:
        """Delete a paper"""
        try:
            if not self.client:
                return self._mock_delete('papers', paper_id)
            
            container = self.containers.get('papers')
            container.delete_item(item=paper_id, partition_key=paper_id)
            return True
        except Exception as e:
            logger.error(f"Error deleting paper: {str(e)}")
            return False
    
    # ========== Chat Operations ==========
    
    async def save_chat_message(self, session_id: str, message_data: Dict) -> Dict:
        """Save a chat message"""
        try:
            if not self.client:
                return self._mock_create('chat', message_data)
            
            # Only set id if not already present
            if 'id' not in message_data:
                message_data['id'] = str(uuid.uuid4())
            message_data['session_id'] = session_id
            # Only set timestamp if not already present
            if 'timestamp' not in message_data:
                message_data['timestamp'] = datetime.utcnow().isoformat()
            
            container = self.containers.get('chat')
            created_item = container.create_item(body=message_data)
            return created_item
        except Exception as e:
            logger.error(f"Error saving chat message: {str(e)}")
            raise
    
    async def get_chat_history(self, session_id: str, limit: int = 50) -> List[Dict]:
        """Get chat history for a session"""
        try:
            if not self.client:
                return [msg for msg in self.mock_storage['chat'].values() 
                       if msg.get('session_id') == session_id][:limit]
            
            container = self.containers.get('chat')
            query = f"SELECT TOP {limit} * FROM c WHERE c.session_id = '{session_id}' ORDER BY c.timestamp ASC"
            items = list(container.query_items(query=query, enable_cross_partition_query=True))

            # Filter out accidental duplicates (same type/content within 2 seconds)
            cleaned_items: List[Dict] = []
            recent_messages: Dict[str, datetime] = {}
            for item in items:
                msg_type = item.get('type', 'ai')
                content = item.get('content', '')
                key = f"{msg_type}:{content}"
                timestamp_str = item.get('timestamp')
                try:
                    timestamp_val = datetime.fromisoformat(timestamp_str) if timestamp_str else None
                except ValueError:
                    timestamp_val = None

                if key in recent_messages and timestamp_val:
                    delta = (timestamp_val - recent_messages[key]).total_seconds()
                    if delta <= 2:
                        continue

                if timestamp_val:
                    recent_messages[key] = timestamp_val
                cleaned_items.append(item)

            return cleaned_items
        except Exception as e:
            logger.error(f"Error getting chat history: {str(e)}")
            return []
    
    # ========== Settings Operations ==========
    
    async def get_settings(self, user_id: str = "default_user") -> Optional[Dict]:
        """Get user settings"""
        try:
            if not self.client:
                return self.mock_storage['settings'].get(user_id, {
                    'id': user_id,
                    'max_results': 10,
                    'theme': 'dark'
                })
            
            container = self.containers.get('settings')
            return container.read_item(item=user_id, partition_key=user_id)
        except exceptions.CosmosResourceNotFoundError:
            return None
        except Exception as e:
            logger.error(f"Error getting settings: {str(e)}")
            return None
    
    async def update_settings(self, user_id: str, settings_data: Dict) -> Dict:
        """Update user settings"""
        try:
            if not self.client:
                settings_data['id'] = user_id
                self.mock_storage['settings'][user_id] = settings_data
                return settings_data
            
            settings_data['id'] = user_id
            container = self.containers.get('settings')
            
            try:
                # Try to update existing
                updated_item = container.upsert_item(body=settings_data)
                return updated_item
            except:
                # Create new if doesn't exist
                created_item = container.create_item(body=settings_data)
                return created_item
        except Exception as e:
            logger.error(f"Error updating settings: {str(e)}")
            raise
    
    # ========== Mock Storage Methods ==========
    
    def _mock_create(self, collection: str, data: Dict) -> Dict:
        """Mock create operation"""
        data['id'] = data.get('id') or str(uuid.uuid4())
        self.mock_storage[collection][data['id']] = data
        return data
    
    def _mock_get(self, collection: str, item_id: str) -> Optional[Dict]:
        """Mock get operation"""
        return self.mock_storage[collection].get(item_id)
    
    def _mock_delete(self, collection: str, item_id: str) -> bool:
        """Mock delete operation"""
        if item_id in self.mock_storage[collection]:
            del self.mock_storage[collection][item_id]
            return True
        return False
    
    def _mock_search_papers(self, query: str, topic: Optional[str] = None) -> List[Dict]:
        """Mock search papers"""
        papers = list(self.mock_storage['papers'].values())
        
        if query:
            papers = [p for p in papers if 
                     query.lower() in p.get('title', '').lower() or 
                     query.lower() in p.get('summary', '').lower()]
        
        if topic:
            papers = [p for p in papers if 
                     topic.lower() in p.get('topic', '').lower()]
        
        return papers


# Global service instance
cosmosdb_service = CosmosDBService()
