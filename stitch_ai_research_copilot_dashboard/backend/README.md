# AI Research Copilot - Backend

FastAPI backend with LangChain, LangGraph, Gemini 2.5, and Azure CosmosDB integration.

## 🚀 Quick Start

### 1. Install Python Dependencies

```powershell
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and add your API keys:

```powershell
cp .env.example .env
```

Then edit `.env` and add:
- **Gemini API Key**: Get from https://makersuite.google.com/app/apikey
- **Azure CosmosDB credentials**: From Azure Portal

### 3. Run the Backend

```powershell
# From the backend directory
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Or use the start script:
```powershell
python app/main.py
```

The API will be available at:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 📦 Project Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app
│   ├── config.py                  # Configuration
│   ├── models/                    # Pydantic models
│   │   ├── paper.py
│   │   ├── chat.py
│   │   └── user.py
│   ├── routers/                   # API endpoints
│   │   ├── papers.py              # Papers API
│   │   ├── chat.py                # Chat API
│   │   ├── memory.py              # Memory API
│   │   └── settings.py            # Settings API
│   └── services/                  # Business logic
│       ├── gemini.py              # Gemini AI integration
│       ├── cosmosdb.py            # CosmosDB operations
│       └── langgraph_workflows.py # LangGraph workflows
├── requirements.txt               # Python dependencies
└── .env.example                   # Environment variables template
```

## 🔧 API Endpoints

### Papers
- `GET /api/papers` - Get all papers
- `GET /api/papers/search?query={query}` - Search papers
- `GET /api/papers/{paper_id}` - Get specific paper
- `POST /api/papers` - Create new paper
- `POST /api/papers/save` - Save paper to memory
- `POST /api/papers/research` - Conduct full research (LangGraph)
- `DELETE /api/papers/{paper_id}` - Delete paper

### Chat
- `POST /api/chat/message` - Send message and get AI response
- `GET /api/chat/history?session_id={id}` - Get chat history
- `DELETE /api/chat/history?session_id={id}` - Clear history
- `POST /api/chat/quick-question` - One-off question

### Memory
- `GET /api/memory/papers` - Get saved papers
- `POST /api/memory/papers` - Save paper to memory
- `DELETE /api/memory/papers/{paper_id}` - Remove paper
- `GET /api/memory/stats` - Get memory statistics
- `GET /api/memory/search?query={query}` - Search memory

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update settings
- `POST /api/settings/test-connection` - Test API connections
- `GET /api/settings/status` - Get service status

## 🧠 AI Features

### LangChain Integration
- **Gemini 2.5** for AI responses
- Conversation context management
- Paper summarization
- Research question answering

### LangGraph Workflows

#### Research Workflow
1. **Search Papers** - Find relevant papers
2. **Analyze Papers** - Summarize using Gemini
3. **Generate Insights** - Create connections and trends
4. **Store Results** - Save to CosmosDB

#### Chat Workflow
1. **Retrieve Context** - Get chat history
2. **Generate Response** - Use Gemini with context
3. **Save Message** - Store in CosmosDB

## 💾 Azure CosmosDB

The backend uses three containers:
- **papers** - Research papers
- **chat_history** - Chat messages
- **user_settings** - User preferences

### Mock Storage Mode
If CosmosDB credentials are not configured, the backend automatically uses in-memory storage for development.

## 🔑 Environment Variables

```env
# Gemini API
GEMINI_API_KEY=your_key_here
MODEL_NAME=gemini-2.0-flash-exp
MAX_TOKENS=2048
TEMPERATURE=0.7

# Azure CosmosDB
AZURE_COSMOS_ENDPOINT=https://your-account.documents.azure.com:443/
AZURE_COSMOS_KEY=your_key_here
AZURE_COSMOS_DATABASE=ai_research_copilot

# Server
PORT=8000
HOST=0.0.0.0
ENVIRONMENT=development
DEBUG=True

# CORS
FRONTEND_URL=http://localhost:3000
```

## 🧪 Testing

### Health Check
```bash
curl http://localhost:8000/health
```

### Test Chat
```bash
curl -X POST http://localhost:8000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message": "What is machine learning?"}'
```

### Test Papers Search
```bash
curl "http://localhost:8000/api/papers/search?query=transformers"
```

## 🐛 Troubleshooting

### Module Import Errors
Make sure you're running from the backend directory:
```powershell
cd backend
python -m uvicorn app.main:app --reload
```

### Gemini API Errors
- Check your API key is valid
- Verify quota at https://makersuite.google.com
- Ensure model name is correct

### CosmosDB Connection Errors
- Verify endpoint URL format
- Check API key permissions
- Ensure database exists

## 📝 Development Mode

The backend runs in **DEMO MODE** when API keys are not configured:
- Gemini responses are mocked with helpful messages
- CosmosDB operations use in-memory storage
- All endpoints still work for testing

This allows you to develop the frontend without immediate backend dependencies!

## 🚀 Production Deployment

### Requirements
- Python 3.9+
- Valid Gemini API key
- Azure CosmosDB account

### Steps
1. Set production environment variables
2. Disable debug mode: `DEBUG=False`
3. Use production ASGI server (Gunicorn)
4. Enable HTTPS
5. Configure rate limiting
6. Set up monitoring

---

**Status**: Backend Complete ✅ | Ready for Integration ✅

Last Updated: October 31, 2025
