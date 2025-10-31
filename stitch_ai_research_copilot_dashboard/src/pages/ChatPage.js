import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Header from '../components/Header';
import api from '../services/api';

const ChatPage = () => {
  const location = useLocation();
  const initialPaper = location.state?.paper || null;
  
  const buildMessagesFromHistory = useCallback((history = []) => {
    const uniqueMessages = [];
    const seen = new Set();
    
    history.forEach((msg, index) => {
      if (!msg) {
        return;
      }
      const key = msg.id || `${msg.type || 'ai'}-${msg.content || ''}`;
      if (seen.has(key)) {
        return;
      }
      seen.add(key);
      uniqueMessages.push({
        id: key,
        type: msg.type === 'user' ? 'user' : 'ai',
        content: msg.content || '',
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
      });
    });
    
    return uniqueMessages;
  }, []);

  const [currentPaper, setCurrentPaper] = useState(initialPaper);
  const [savedPapers, setSavedPapers] = useState([]);
  const [showPapersSidebar, setShowPapersSidebar] = useState(false);
  const [showChatSessions, setShowChatSessions] = useState(false);
  const [chatSessions, setChatSessions] = useState([]);
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: initialPaper 
        ? `I'm ready to discuss "${initialPaper.title}". What would you like to know about this paper?`
        : 'Welcome to your AI Research Assistant. How can I help you with your research today?',
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Initialize session on mount
  useEffect(() => {
    const initializeSession = async () => {
      if (initialPaper) {
        // Try to find existing session for this paper
        try {
          const response = await api.getChatSessions();
          const existingSession = response.sessions?.find(s => s.paper_id === initialPaper.id);
          
          if (existingSession) {
            // Load existing chat history
            setSessionId(existingSession.session_id);
            const history = await api.getChatHistory(existingSession.session_id);
            if (history && history.length > 0) {
              setMessages(buildMessagesFromHistory(history));
            }
          } else {
            // Create new session for this paper
            setSessionId(`paper_${initialPaper.id}_${Date.now()}`);
          }
        } catch (error) {
          console.error('Error initializing paper session:', error);
          setSessionId(`paper_${initialPaper.id}_${Date.now()}`);
        }
      } else {
        // General chat - create new session
        setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
      }
    };
    
    initializeSession();
    loadSavedPapers();
    loadChatSessions();
  }, []);

  const loadChatSessions = async () => {
    try {
      const response = await api.getChatSessions();
      setChatSessions(response.sessions || []);
    } catch (error) {
      console.error('Error loading chat sessions:', error);
    }
  };

  const loadSavedPapers = async () => {
    try {
      const response = await api.getAllPapers(50);
      setSavedPapers(response || []);
    } catch (error) {
      console.error('Error loading saved papers:', error);
    }
  };

  const handleNewChat = () => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    setCurrentPaper(null);
    setMessages([{
      id: 1,
      type: 'ai',
      content: 'Welcome to your AI Research Assistant. How can I help you with your research today?',
      timestamp: new Date(),
    }]);
    setShowChatSessions(false);
  };

  const handleLoadSession = async (session) => {
    setSessionId(session.session_id);
    setShowChatSessions(false);
    try {
      const history = await api.getChatHistory(session.session_id);
      if (history && history.length > 0) {
        setMessages(buildMessagesFromHistory(history));
      }
    } catch (error) {
      console.error('Error loading session:', error);
    }
  };

  const handleSelectPaper = async (paper) => {
    setCurrentPaper(paper);
    setShowPapersSidebar(false);
    
    // Try to load existing chat history for this paper
    try {
      // First, search for existing sessions with this paper_id
      const sessions = await api.getChatSessions();
      const paperSession = sessions.sessions?.find(s => s.paper_id === paper.id);
      
      if (paperSession) {
        // Load existing chat for this paper
        setSessionId(paperSession.session_id); // Use existing session ID first
        const history = await api.getChatHistory(paperSession.session_id);
        if (history && history.length > 0) {
          setMessages(buildMessagesFromHistory(history));
          return;
        }
      }
    } catch (error) {
      console.error('Error loading paper chat history:', error);
    }
    
    // No existing chat, start fresh with new session ID
    const paperSessionId = `paper_${paper.id}_${Date.now()}`;
    setSessionId(paperSessionId);
    setMessages([{
      id: 1,
      type: 'ai',
      content: `I'm now ready to discuss "${paper.title}". What would you like to know about this paper?`,
      timestamp: new Date(),
    }]);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (inputMessage.trim() && !isLoading) {
      const newMessage = {
        id: messages.length + 1,
        type: 'user',
        content: inputMessage,
        timestamp: new Date(),
      };
      setMessages([...messages, newMessage]);
      setInputMessage('');
      setIsLoading(true);
      
      try {
        // Send message to backend with paper context if available
        const response = await api.sendChatMessage(
          inputMessage,
          messages.map(m => ({ type: m.type, content: m.content })),
          sessionId,
          currentPaper?.id,
          currentPaper
        );
        
        const aiResponse = {
          id: messages.length + 2,
          type: 'ai',
          content: response.message,
          timestamp: new Date(response.timestamp),
        };
        setMessages(prev => [...prev, aiResponse]);
      } catch (error) {
        console.error('Error sending message:', error);
        const errorMessage = {
          id: messages.length + 2,
          type: 'ai',
          content: `I apologize, but I encountered an error: ${error.message}. Please make sure the backend is running and configured.`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="relative flex h-screen w-full flex-col">
      <Header />
      
      <main className="flex flex-1 overflow-hidden">
        {/* Chat Sessions Sidebar */}
        {showChatSessions && (
          <div className="w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-900 dark:text-white">Chat History</h3>
                <button 
                  onClick={() => setShowChatSessions(false)}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <span className="material-symbols-outlined text-gray-500">close</span>
                </button>
              </div>
              <button
                onClick={handleNewChat}
                className="w-full flex items-center justify-center gap-2 bg-primary text-white rounded-lg px-4 py-2 hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined">add</span>
                <span>New Chat</span>
              </button>
            </div>
            <div className="p-2 space-y-2">
              {chatSessions.map(session => (
                <button
                  key={session.session_id}
                  onClick={() => handleLoadSession(session)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    sessionId === session.session_id 
                      ? 'bg-primary/10 border-2 border-primary' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent'
                  }`}
                >
                  <p className="font-medium text-sm text-gray-900 dark:text-white line-clamp-2">
                    {session.preview || 'Chat session'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(session.last_message_time).toLocaleDateString()}
                  </p>
                </button>
              ))}
              {chatSessions.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No previous chats
                </p>
              )}
            </div>
          </div>
        )}
        
        {/* Saved Papers Sidebar */}
        {showPapersSidebar && (
          <div className="w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 dark:text-white">Saved Papers</h3>
                <button 
                  onClick={() => setShowPapersSidebar(false)}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <span className="material-symbols-outlined text-gray-500">close</span>
                </button>
              </div>
            </div>
            <div className="p-2 space-y-2">
              {savedPapers.map(paper => (
                <button
                  key={paper.id}
                  onClick={() => handleSelectPaper(paper)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    currentPaper?.id === paper.id 
                      ? 'bg-primary/10 border-2 border-primary' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent'
                  }`}
                >
                  <p className="font-medium text-sm text-gray-900 dark:text-white line-clamp-2">
                    {paper.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {Array.isArray(paper.authors) ? paper.authors[0] : paper.authors} • {paper.year}
                  </p>
                </button>
              ))}
              {savedPapers.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No saved papers yet
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col flex-1 h-full">
          {/* Current Paper Context Bar */}
          {currentPaper && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-b border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">article</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">
                    {currentPaper.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {Array.isArray(currentPaper.authors) ? currentPaper.authors.join(', ') : currentPaper.authors} • {currentPaper.year}
                  </p>
                </div>
                <button
                  onClick={() => setCurrentPaper(null)}
                  className="p-1 rounded hover:bg-white/50 dark:hover:bg-gray-700"
                  title="Clear paper context"
                >
                  <span className="material-symbols-outlined text-gray-500">close</span>
                </button>
              </div>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10">
            <div className="mx-auto max-w-4xl space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 p-4 ${
                    message.type === 'user' ? 'justify-end' : ''
                  }`}
                >
                  {message.type === 'ai' && (
                    <div
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-10 shrink-0 border border-gray-200 dark:border-gray-700"
                      style={{
                        backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBADu-W-WRIppodcFx8YSKvLVPkQWssJsWLuCnsg5aS1E-a1PIz2TDjuoFbwcnzvGD8kjEnoAQ9vpMZ9c9dgr0lNimWHoudtlwOkERnZt0OEvS4SQA3nVuz4a6VLvgHD0KD4k3cso_K3j0NvRlpTonPWbBqx49t27R3gDVoiS8RnBsPljKhZDxIAd1UzXLQO8mevfsR1KwPNA9yx3CSqQW2BkMH0fLbPGvAGOuHWQ9DyAjKY3cO6Y3gsy9NEgv0Vnytru2yXLtNsVQ5")',
                      }}
                    />
                  )}
                  
                  <div className={`flex flex-1 flex-col gap-1 ${message.type === 'user' ? 'items-end' : 'items-start'}`}>
                    <p className={`text-gray-500 dark:text-[#92a0c9] text-[13px] font-medium leading-normal ${message.type === 'user' ? 'text-right' : ''}`}>
                      {message.type === 'ai' ? 'Gemini 2.5' : 'User'}
                    </p>
                    <div
                      className={`text-base font-normal leading-relaxed max-w-2xl rounded-lg px-4 py-3 ${
                        message.type === 'ai'
                          ? 'bg-gray-100 dark:bg-[#232c48] text-gray-800 dark:text-white rounded-tl-none prose prose-sm dark:prose-invert max-w-none'
                          : 'bg-primary text-white rounded-tr-none'
                      }`}
                    >
                      {message.type === 'ai' ? (
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]}
                          components={{
                            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                            ul: ({node, ...props}) => <ul className="mb-2 ml-4 list-disc" {...props} />,
                            ol: ({node, ...props}) => <ol className="mb-2 ml-4 list-decimal" {...props} />,
                            li: ({node, ...props}) => <li className="mb-1" {...props} />,
                            code: ({node, inline, ...props}) => 
                              inline ? 
                                <code className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-sm" {...props} /> :
                                <code className="block bg-gray-200 dark:bg-gray-700 p-2 rounded text-sm overflow-x-auto" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
                            em: ({node, ...props}) => <em className="italic" {...props} />,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                  </div>
                  
                  {message.type === 'user' && (
                    <div
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-10 shrink-0 border border-gray-200 dark:border-gray-700"
                      style={{
                        backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDRCd7H9OwAc5aQbPswbDBiVuMH07LFWPEYr3pQPSgsu6CWflO6hObY1Ti83g1aO_qfo68lm6rYODMLjCvL-SNMx1zah6IsYmVNbLRvt5wxcikhzhR3a2PytxoeKckr9jcNBhOaudQ0T04WIyoXy8SKUiWngvvt7W_5Zh_9WBLC67w9hYgLb5cFrNLh-ZLZNrEHg963xb12JFi9CnMNb33z0icyKwH5bMBTxQzgMPZIz5xlRl3idx5eKdnIGunrJre9JZ7k7eor3tj2")',
                      }}
                    />
                  )}
                </div>
              ))}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="flex items-start gap-3 p-4">
                  <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-10 shrink-0 border border-gray-200 dark:border-gray-700"
                    style={{
                      backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBADu-W-WRIppodcFx8YSKvLVPkQWssJsWLuCnsg5aS1E-a1PIz2TDjuoFbwcnzvGD8kjEnoAQ9vpMZ9c9dgr0lNimWHoudtlwOkERnZt0OEvS4SQA3nVuz4a6VLvgHD0KD4k3cso_K3j0NvRlpTonPWbBqx49t27R3gDVoiS8RnBsPljKhZDxIAd1UzXLQO8mevfsR1KwPNA9yx3CSqQW2BkMH0fLbPGvAGOuHWQ9DyAjKY3cO6Y3gsy9NEgv0Vnytru2yXLtNsVQ5")',
                    }}
                  />
                  <div className="flex flex-1 flex-col gap-1 items-start">
                    <p className="text-gray-500 dark:text-[#92a0c9] text-[13px] font-medium leading-normal">
                      Gemini 2.5
                    </p>
                    <div className="text-base font-normal leading-relaxed flex max-w-2xl rounded-lg px-4 py-3 bg-gray-100 dark:bg-[#232c48] text-gray-800 dark:text-white rounded-tl-none">
                      <p className="animate-pulse">Thinking...</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 dark:border-[#232c48] bg-white dark:bg-background-dark p-4">
            <div className="mx-auto max-w-4xl">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowChatSessions(!showChatSessions);
                    setShowPapersSidebar(false);
                  }}
                  className="flex items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-3 text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                  title="Chat history"
                >
                  <span className="material-symbols-outlined">history</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPapersSidebar(!showPapersSidebar);
                    setShowChatSessions(false);
                  }}
                  className="flex items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-3 text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                  title="Saved papers"
                >
                  <span className="material-symbols-outlined">folder_open</span>
                </button>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={currentPaper ? `Ask about "${currentPaper.title}"...` : "Type your question here..."}
                  className="form-input flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-white transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!inputMessage.trim() || isLoading}
                >
                  {isLoading ? (
                    <span className="material-symbols-outlined animate-spin">refresh</span>
                  ) : (
                    <span className="material-symbols-outlined">send</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
