# 🔌 Backend Integration Guide

This guide outlines how to integrate the FastAPI backend with this React frontend.

## 📋 Backend Architecture Plan

### Technology Stack
- **FastAPI** - Python web framework for building APIs
- **Uvicorn** - ASGI server for running FastAPI
- **LangChain** - Framework for LLM applications
- **LangGraph** - Workflow orchestration
- **Gemini 2.5** - Google's LLM for AI responses
- **Azure CosmosDB** - NoSQL database for data persistence

## 🏗️ Backend Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Configuration and environment variables
│   ├── models/
│   │   ├── paper.py         # Research paper models
│   │   ├── chat.py          # Chat message models
│   │   └── user.py          # User settings models
│   ├── routers/
│   │   ├── papers.py        # Research paper endpoints
│   │   ├── chat.py          # Chat endpoints
│   │   ├── memory.py        # Knowledge memory endpoints
│   │   └── settings.py      # Settings endpoints
│   ├── services/
│   │   ├── gemini.py        # Gemini API integration
│   │   ├── langchain.py     # LangChain orchestration
│   │   ├── langgraph.py     # LangGraph workflows
│   │   └── cosmosdb.py      # Azure CosmosDB operations
│   └── utils/
│       └── helpers.py       # Utility functions
├── requirements.txt         # Python dependencies
└── .env.example            # Environment variables template
```

## 🔗 API Endpoints to Implement

### 1. Research Papers API

**Base URL:** `/api/papers`

```python
# GET /api/papers - Get all papers
# GET /api/papers/search?query={query}&topic={topic} - Search papers
# POST /api/papers - Add new paper
# GET /api/papers/{paper_id} - Get specific paper
# PUT /api/papers/{paper_id} - Update paper
# DELETE /api/papers/{paper_id} - Delete paper
```

**Frontend Integration Points:**
- `src/pages/ResearchPapersPage.js` - Search and display papers
- `src/pages/HomePage.js` - Search functionality

### 2. Chat API

**Base URL:** `/api/chat`

```python
# POST /api/chat/message - Send chat message and get AI response
# GET /api/chat/history - Get chat history
# DELETE /api/chat/history - Clear chat history
```

**Frontend Integration Points:**
- `src/pages/ChatPage.js` - Send messages and receive responses

**Example Request:**
```javascript
const response = await fetch('/api/chat/message', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "Summarize the paper 'Attention Is All You Need'",
    context: [] // Previous messages for context
  })
});
```

### 3. Knowledge Memory API

**Base URL:** `/api/memory`

```python
# GET /api/memory/papers - Get saved papers
# POST /api/memory/papers - Save a paper
# DELETE /api/memory/papers/{paper_id} - Remove saved paper
# GET /api/memory/stats - Get memory statistics
```

**Frontend Integration Points:**
- `src/pages/KnowledgeMemoryPage.js` - Display saved papers and stats

### 4. Settings API

**Base URL:** `/api/settings`

```python
# GET /api/settings - Get user settings
# PUT /api/settings - Update user settings
# POST /api/settings/test-connection - Test API connections
```

**Frontend Integration Points:**
- `src/pages/SettingsPage.js` - Save and load settings

## 🔧 Backend Setup Steps

### 1. Create FastAPI Application

```python
# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import papers, chat, memory, settings

app = FastAPI(title="AI Research Copilot API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(papers.router, prefix="/api/papers", tags=["papers"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(memory.router, prefix="/api/memory", tags=["memory"])
app.include_router(settings.router, prefix="/api/settings", tags=["settings"])

@app.get("/")
def read_root():
    return {"message": "AI Research Copilot API"}
```

### 2. Environment Variables

Create `.env` file:
```env
# Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Azure CosmosDB
AZURE_COSMOS_ENDPOINT=https://your-account.documents.azure.com:443/
AZURE_COSMOS_KEY=your_cosmos_key_here
AZURE_COSMOS_DATABASE=ai_research_copilot
AZURE_COSMOS_CONTAINER=papers

# Server
PORT=8000
ENVIRONMENT=development
```

### 3. Install Dependencies

```bash
pip install fastapi uvicorn python-dotenv
pip install langchain langchain-google-genai langgraph
pip install azure-cosmos aiohttp
```

### 4. Run Backend Server

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

## 🌐 Frontend API Integration

### Create API Service Layer

Create `src/services/api.js`:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  async searchPapers(query, topic = '') {
    const params = new URLSearchParams({ query, topic });
    const response = await fetch(`${API_BASE_URL}/papers/search?${params}`);
    return response.json();
  }

  async sendChatMessage(message, context = []) {
    const response = await fetch(`${API_BASE_URL}/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context })
    });
    return response.json();
  }

  async getSavedPapers() {
    const response = await fetch(`${API_BASE_URL}/memory/papers`);
    return response.json();
  }

  async saveSettings(settings) {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return response.json();
  }
}

export default new ApiService();
```

### Update Frontend Components

In `src/pages/ChatPage.js`, replace the mock response:

```javascript
import api from '../services/api';

const handleSendMessage = async (e) => {
  e.preventDefault();
  if (inputMessage.trim()) {
    const newMessage = {
      id: messages.length + 1,
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };
    setMessages([...messages, newMessage]);
    setInputMessage('');
    
    // Call backend API
    try {
      const response = await api.sendChatMessage(inputMessage, messages);
      const aiResponse = {
        id: messages.length + 2,
        type: 'ai',
        content: response.message,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }
};
```

## 🧪 Testing the Integration

### 1. Test Backend API
```bash
# Test papers endpoint
curl http://localhost:8000/api/papers/search?query=transformer

# Test chat endpoint
curl -X POST http://localhost:8000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message": "What is attention mechanism?"}'
```

### 2. Run Frontend with Backend
```bash
# Terminal 1 - Backend
cd backend
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd ..
npm start
```

## 📝 Next Steps Checklist

- [ ] Set up FastAPI project structure
- [ ] Implement Gemini API integration
- [ ] Set up Azure CosmosDB connection
- [ ] Create LangChain workflows
- [ ] Implement LangGraph orchestration
- [ ] Build API endpoints (papers, chat, memory, settings)
- [ ] Create API service layer in frontend
- [ ] Update frontend components to use real APIs
- [ ] Add error handling and loading states
- [ ] Implement authentication (optional)
- [ ] Add API rate limiting
- [ ] Write API documentation (OpenAPI/Swagger)
- [ ] Deploy backend to cloud (Azure, AWS, etc.)

## 🚀 Deployment

### Backend Deployment Options
1. **Azure App Service** - Easy deployment for Python apps
2. **AWS Elastic Beanstalk** - Auto-scaling Python hosting
3. **Google Cloud Run** - Serverless container deployment
4. **Docker + VM** - Full control deployment

### Frontend Deployment Options
1. **Vercel** - Easy React deployment with CI/CD
2. **Netlify** - Static site hosting with forms
3. **Azure Static Web Apps** - Integrated with Azure backend
4. **AWS Amplify** - Full-stack deployment

---

**Ready to build the backend?** Start with the FastAPI setup and gradually add features!
