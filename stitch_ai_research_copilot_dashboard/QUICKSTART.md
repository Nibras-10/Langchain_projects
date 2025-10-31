# 🚀 Quick Start Guide

## Getting Your AI Research Copilot Running

### Step 1: Install Dependencies
Open PowerShell in this directory and run:
```powershell
npm install
```

### Step 2: Start the Development Server
```powershell
npm start
```

The app will automatically open in your browser at `http://localhost:3000`

### Step 3: Explore the Pages

Navigate through the application using the top navigation bar:

1. **🏠 Home** - Main dashboard with search functionality
2. **🔍 Research** - Browse research papers (click the search icon)
3. **💬 Chat** - AI chat interface (click the chat icon)
4. **💾 Memory** - View saved papers (click the database icon)
5. **⚙️ Settings** - Configure API keys (click the settings icon)

### Current Status

✅ **Frontend Complete** - All pages are working with routing
⏳ **Backend Pending** - API integration coming next

### What Works Now:
- Page navigation and routing
- Responsive design (try resizing your browser!)
- Dark mode UI
- Interactive components
- Form inputs and buttons

### What's Coming Next:
- FastAPI backend
- LangChain + LangGraph integration
- Gemini 2.5 AI responses
- Azure CosmosDB storage
- Real paper search
- Actual AI chat functionality

### Troubleshooting

**Port 3000 already in use?**
```powershell
# Kill the process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

**Dependencies not installing?**
```powershell
# Clear npm cache and try again
npm cache clean --force
npm install
```

**Browser not opening automatically?**
Manually navigate to: `http://localhost:3000`

---

Happy Coding! 🎉
