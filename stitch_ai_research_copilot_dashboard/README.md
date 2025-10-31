# AI Research Copilot Dashboard

An AI assistant that helps researchers find, summarize, and chat about research papers using generative AI and memory.

## 🎯 Project Overview

A full-stack application combining React frontend with FastAPI backend, powered by LangChain, LangGraph, Gemini 2.5, and Azure CosmosDB.

## � Screenshots

> A quick peek at the experience. All screenshots are in the `images/` folder and render inline below.

<p align="center">
  <img src="./images/Screenshot 2025-10-31 183300.png" alt="Research Papers page" width="48%"/>
  <img src="./images/Screenshot 2025-10-31 185140.png" alt="Chat with paper context" width="48%"/>
</p>

<p align="center">
  <img src="./images/Screenshot 2025-10-31 185154.png" alt="Knowledge Memory stats" width="48%"/>
  <img src="./images/Screenshot 2025-10-31 185227.png" alt="Saved papers list" width="48%"/>
</p>

<p align="center">
  <img src="./images/Screenshot 2025-10-31 185240.png" alt="Chat sessions sidebar" width="48%"/>
  <img src="./images/Screenshot 2025-10-31 185251.png" alt="Settings and integrations" width="48%"/>
</p>

## �🛠️ Technology Stack

| Layer                      | Technology                    | Status | Purpose                                                                               |
| -------------------------- | ----------------------------- | ------ | ------------------------------------------------------------------------------------- |
| **Frontend (UI)**          | ⚛️ **React**                 | ✅     | Builds the user interface with pages like Home, Research, Chat, Memory, and Settings |
| **Routing**                | 🧭 **React Router**          | ✅     | Client-side routing for single-page application navigation                            |
| **Styling**                | 🎨 **Tailwind CSS**          | ✅     | Utility-first CSS framework for responsive design                                     |
| **Icons**                  | 🔤 **Material Symbols**      | ✅     | Google's Material Symbols for consistent iconography                                  |
| **Backend Framework**      | ⚡ **FastAPI**                | ✅     | Handles API endpoints — connects frontend to AI logic and database                    |
| **Web Server**             | 🚀 **Uvicorn**                | ✅     | Runs the FastAPI backend and handles all HTTP requests asynchronously                 |
| **AI Orchestration Layer** | 🧠 **LangChain**              | ✅     | Manages prompts, context, and interaction with the Gemini model                       |
| **Workflow Management**    | 🔁 **LangGraph**              | ✅     | Controls the step-by-step AI process — "Search → Summarize → Store → Retrieve"       |
| **LLM Engine**             | 💬 **Gemini 2.5**             | ✅     | The AI model that generates summaries, answers, and insights                          |
| **Database**               | ☁️ **Azure CosmosDB**         | ✅     | Stores user data, chat memory, and summarized results persistently                    |

## 📁 Project Structure

```
stitch_ai_research_copilot_dashboard/
├── backend/                        # FastAPI Backend
│   ├── app/
│   │   ├── main.py                # FastAPI application
│   │   ├── config.py              # Configuration
│   │   ├── models/                # Pydantic models
│   │   ├── routers/               # API endpoints
│   │   └── services/              # Business logic
│   │       ├── gemini.py          # Gemini AI integration
│   │       ├── cosmosdb.py        # CosmosDB operations
│   │       └── langgraph_workflows.py  # LangGraph workflows
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
├── public/                         # React Public Files
│   └── index.html
├── src/                            # React Source Code
│   ├── components/
│   │   └── Header.js              # Navigation header
│   ├── pages/                     # Page components
│   │   ├── HomePage.js
│   │   ├── ResearchPapersPage.js
│   │   ├── ChatPage.js
│   │   ├── KnowledgeMemoryPage.js
│   │   └── SettingsPage.js
│   ├── services/
│   │   └── api.js                 # API service layer
│   ├── App.js                     # Main app with routing
│   └── index.js                   # React entry point
├── start-backend.bat               # Start backend script
├── start-fullstack.bat             # Start both frontend & backend
├── package.json
├── .gitignore
├── README.md                       # This file
├── QUICKSTART.md
└── BACKEND_INTEGRATION.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v14 or higher)
- **Python** 3.9+
- **Gemini API Key** (Get from [Google AI Studio](https://makersuite.google.com/app/apikey))
- **Azure CosmosDB** (Optional - uses mock storage if not configured)

### Installation

#### 1. Install Frontend Dependencies

```powershell
npm install
```

#### 2. Install Backend Dependencies

```powershell
cd backend
pip install -r requirements.txt
```

#### 3. Configure Backend

Copy the example environment file:

```powershell
cd backend
copy .env.example .env
```

Edit `.env` and add your API keys:

```env
# Gemini API (Required for AI features)
GEMINI_API_KEY=your_gemini_api_key_here

# Azure CosmosDB (Optional - uses mock storage if not set)
AZURE_COSMOS_ENDPOINT=https://your-account.documents.azure.com:443/
AZURE_COSMOS_KEY=your_cosmos_key_here
```

### Running the Application

#### Option 1: Run Everything Together (Recommended)

Double-click `start-fullstack.bat` or run:

```powershell
./start-fullstack.bat
```

This starts both backend and frontend automatically!

#### Option 2: Run Separately

**Terminal 1 - Backend:**
```powershell
cd backend
python -m uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```powershell
npm start
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **API ReDoc**: http://localhost:8000/redoc

## 📄 Pages & Features

### 🏠 Home (`/`)
- Main dashboard with search functionality
- Recent research topics
- Quick search interface

### 🔍 Research Papers (`/research`)
- Browse and search research papers
- Filter by topic
- View paper details
- Save papers to memory

### 💬 Chat (`/chat`)
- Interactive AI chat powered by Gemini 2.5
- Conversation history
- Context-aware responses
- Research question answering

### 💾 Knowledge Memory (`/memory`)
- View all saved papers
- Statistics dashboard
- Search within saved papers
- Manage your research collection

### ⚙️ Settings (`/settings`)
- Configure Gemini API key
- Set Azure CosmosDB credentials
- Customize search preferences
- Test API connections
- Theme selection

## 🎨 Features

### ✅ Fully Implemented

- ✅ Complete React frontend with routing
- ✅ FastAPI backend with full CRUD operations
- ✅ LangChain integration for AI conversations
- ✅ LangGraph workflows for research processes
- ✅ Gemini 2.5 AI responses
- ✅ Azure CosmosDB integration (with mock storage fallback)
- ✅ Real-time chat functionality
- ✅ Paper search and management
- ✅ Settings and configuration UI
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Dark mode
- ✅ Loading states and error handling
- ✅ API service layer
- ✅ CORS configuration

### 🔄 Backend Features

#### LangChain Integration
- Conversation context management
- Prompt engineering
- Multi-turn conversations
- Paper summarization

#### LangGraph Workflows
- **Research Workflow**: Search → Analyze → Generate Insights → Store
- **Chat Workflow**: Retrieve Context → Generate Response → Save

#### CosmosDB Operations
- Papers CRUD
- Chat history storage
- User settings persistence
- Mock storage mode for development

## 🔧 API Endpoints

### Papers
- `GET /api/papers` - Get all papers
- `GET /api/papers/search` - Search papers
- `POST /api/papers/research` - Conduct full research (LangGraph workflow)
- `POST /api/papers/save` - Save paper to memory
- `DELETE /api/papers/{id}` - Delete paper

### Chat
- `POST /api/chat/message` - Send message, get AI response
- `GET /api/chat/history` - Get chat history
- `DELETE /api/chat/history` - Clear history

### Memory
- `GET /api/memory/papers` - Get saved papers
- `GET /api/memory/stats` - Get statistics
- `GET /api/memory/search` - Search within memory

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update settings
- `POST /api/settings/test-connection` - Test API connections
- `GET /api/settings/status` - Get service status

## � Configuration

### Demo Mode

The backend automatically runs in **DEMO MODE** when API keys are not configured:

- ✅ All endpoints work
- ✅ Mock AI responses with helpful messages
- ✅ In-memory storage instead of CosmosDB
- ✅ Full frontend functionality
- ✅ Perfect for development and testing

### Production Mode

With valid API keys configured:
- ✅ Real Gemini 2.5 AI responses
- ✅ Persistent storage in Azure CosmosDB
- ✅ Full LangChain capabilities
- ✅ Complete research workflows

## 🧪 Testing

### Health Check
```bash
curl http://localhost:8000/health
```

### Test Chat
```bash
curl -X POST http://localhost:8000/api/chat/message \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"What is machine learning?\"}"
```

### Test Papers Search
```bash
curl "http://localhost:8000/api/papers/search?query=transformers"
```

## 📝 Development Notes

### Adding New Features

1. **Backend**: Add endpoints in `backend/app/routers/`
2. **Frontend**: Add API calls in `src/services/api.js`
3. **UI**: Update page components in `src/pages/`

### Project Commands

```powershell
# Frontend
npm start              # Start dev server
npm run build          # Build for production
npm test               # Run tests

# Backend
cd backend
python -m uvicorn app.main:app --reload  # Start with hot reload
pip install -r requirements.txt          # Install dependencies
```

## 🐛 Troubleshooting

### Frontend won't start
```powershell
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Backend import errors
```powershell
# Make sure you're in the backend directory
cd backend
python -m uvicorn app.main:app --reload
```

### Port already in use
```powershell
# Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Kill process on port 8000
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess | Stop-Process
```

### Gemini API errors
- Verify API key is correct
- Check quota at https://makersuite.google.com
- Ensure model name is `gemini-2.0-flash-exp`

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build: `npm run build`
2. Deploy `build/` folder
3. Set `REACT_APP_API_URL` environment variable

### Backend (Azure/AWS/GCP)
1. Install dependencies
2. Set production environment variables
3. Use Gunicorn: `gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker`
4. Enable HTTPS
5. Configure CORS for production domain

## 📚 Documentation

- **README.md** - This file (main documentation)
- **QUICKSTART.md** - Quick start guide
- **BACKEND_INTEGRATION.md** - Detailed backend integration guide
- **backend/README.md** - Backend-specific documentation

## 🤝 Contributing

This project follows best practices for:
- Code organization
- API design
- Error handling
- State management
- Responsive design

## 📝 Notes

### Current Status

**✅ FULLY FUNCTIONAL**

- Frontend: Complete with all pages and routing
- Backend: Complete with LangChain, LangGraph, Gemini, and CosmosDB
- Integration: Frontend connected to backend via API service layer
- Demo Mode: Works without API keys for development
- Production Ready: Add API keys for full functionality

### Getting Your API Keys

#### Gemini API Key (Required for AI)
1. Visit https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy and add to `backend/.env`

#### Azure CosmosDB (Optional)
1. Go to Azure Portal
2. Create CosmosDB account
3. Copy endpoint and key
4. Add to `backend/.env`

---

**Status**: 🎉 **COMPLETE** - Backend & Frontend Integrated ✅

**Last Updated**: October 31, 2025

**Ready to use**: Just add your API keys and start researching!
