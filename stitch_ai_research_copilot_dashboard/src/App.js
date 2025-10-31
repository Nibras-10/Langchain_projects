import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ResearchPapersPage from './pages/ResearchPapersPage';
import ChatPage from './pages/ChatPage';
import KnowledgeMemoryPage from './pages/KnowledgeMemoryPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <Router>
      <div className="relative flex h-auto min-h-screen w-full flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/research" element={<ResearchPapersPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/memory" element={<KnowledgeMemoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
