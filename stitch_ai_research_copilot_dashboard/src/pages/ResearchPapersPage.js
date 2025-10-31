import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../services/api';

const ResearchPapersPage = () => {
  const navigate = useNavigate();
  
  // Load persisted state from localStorage
  const [searchQuery, setSearchQuery] = useState(() => {
    return localStorage.getItem('research_search_query') || '';
  });
  const [selectedTopic, setSelectedTopic] = useState(() => {
    return localStorage.getItem('research_selected_topic') || '';
  });
  const [papers, setPapers] = useState(() => {
    const saved = localStorage.getItem('research_papers');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  
  // AI Research state
  const [showAIResearch, setShowAIResearch] = useState(false);
  const [aiResearching, setAiResearching] = useState(false);
  const [aiResearchResults, setAiResearchResults] = useState(null);

  // Persist state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('research_search_query', searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    localStorage.setItem('research_selected_topic', selectedTopic);
  }, [selectedTopic]);

  useEffect(() => {
    localStorage.setItem('research_papers', JSON.stringify(papers));
  }, [papers]);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.getCategories();
        setCategories(response.categories || []);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Search papers only when user enters a query or selects a topic
  useEffect(() => {
    const searchPapers = async () => {
      // Clear results only if both query and topic are explicitly empty
      if (!searchQuery && !selectedTopic) {
        // Only clear if papers exist (user cleared the search)
        if (papers.length > 0 && searchQuery === '' && selectedTopic === '') {
          setPapers([]);
          localStorage.removeItem('research_papers');
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Pass query and topic separately to the API
        const response = await api.searchPapers(searchQuery || '', selectedTopic, 20);
        setPapers(response.papers || []);
      } catch (err) {
        setError('Failed to search papers');
        console.error('Error searching papers:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchPapers, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, selectedTopic]);

  const handleSavePaper = async (paper) => {
    try {
      await api.savePaper(paper);
      alert('Paper saved successfully!');
    } catch (err) {
      console.error('Error saving paper:', err);
      alert('Failed to save paper');
    }
  };

  const handleChatAboutPaper = (paper) => {
    // Navigate to chat with paper context
    navigate('/chat', { 
      state: { 
        paper: {
          id: paper.id,
          title: paper.title,
          authors: paper.authors,
          year: paper.year,
          abstract: paper.abstract || paper.summary,
          url: paper.url,
          pdf_url: paper.pdf_url
        }
      } 
    });
  };

  const handleAIResearch = async () => {
    if (!searchQuery && !selectedTopic) {
      alert('Please enter a search query or select a topic first');
      return;
    }

    try {
      setAiResearching(true);
      setShowAIResearch(true);
      setAiResearchResults(null);
      
      let query = searchQuery || '';
      if (selectedTopic) {
        query = `${query} ${selectedTopic}`.trim();
      }
      
      const results = await api.conductResearch(query);
      setAiResearchResults(results);
    } catch (err) {
      console.error('Error conducting AI research:', err);
      setError('Failed to conduct AI research');
    } finally {
      setAiResearching(false);
    }
  };

  return (
    <div className="flex h-full grow flex-col">
      <Header />
      
      {/* Main Content Area */}
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          {/* Page Heading and Filters */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h1 className="text-3xl font-black leading-tight tracking-[-0.033em] text-gray-900 dark:text-white md:text-4xl">
              Research Papers
            </h1>
            
            <div className="flex flex-col gap-3 sm:flex-row">
              {/* AI Research Button */}
              <button
                onClick={handleAIResearch}
                disabled={loading || aiResearching}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-primary px-4 text-sm font-bold text-white transition-all hover:from-purple-700 hover:to-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-lg">psychology</span>
                <span>{aiResearching ? 'Researching...' : 'AI Research'}</span>
              </button>
              
              {/* Search Input */}
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <span className="material-symbols-outlined text-gray-400 dark:text-gray-500">search</span>
                </div>
                <input
                  className="form-input block h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border-gray-300 bg-white pl-10 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary dark:border-white/10 dark:bg-background-dark/50 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-primary dark:focus:ring-primary sm:min-w-[300px]"
                  placeholder="Search by title, author, or keyword..."
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              {/* Topic Filter */}
              <div className="relative">
                <select
                  className="form-select block h-12 w-full appearance-none rounded-lg border-gray-300 bg-white pr-8 text-gray-900 focus:border-primary focus:ring-primary dark:border-white/10 dark:bg-background-dark/50 dark:text-white dark:focus:border-primary dark:focus:ring-primary"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                >
                  <option value="">All Topics</option>
                  {categories.map((cat) => (
                    <option key={cat.code} value={cat.code}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <span className="material-symbols-outlined text-gray-400 dark:text-gray-500">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Searching arXiv...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* No Results */}
          {!loading && !error && papers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="material-symbols-outlined mb-4 text-6xl text-gray-400">search_off</span>
              <p className="text-lg text-gray-600 dark:text-gray-400">No papers found</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Try a different search term</p>
            </div>
          )}

          {/* Papers Grid */}
          {!loading && papers.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {papers.map((paper) => (
                <div
                  key={paper.id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-white/10 dark:bg-gray-800"
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="text-lg font-bold leading-tight text-gray-900 dark:text-white">
                      {paper.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors} • {paper.year}
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    {paper.topics && paper.topics.slice(0, 2).map((topic, idx) => (
                      <span key={idx} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary dark:bg-primary/20">
                        {topic}
                      </span>
                    ))}
                    {paper.citations > 0 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {paper.citations} citations
                      </span>
                    )}
                  </div>
                  
                  <p className="line-clamp-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {paper.abstract || paper.summary}
                  </p>
                  
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleChatAboutPaper(paper)}
                      className="flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-purple-700"
                      title="Chat about this paper"
                    >
                      <span className="material-symbols-outlined text-lg">chat</span>
                      <span className="hidden sm:inline">Chat</span>
                    </button>
                    <a
                      href={paper.pdf_url || paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                    >
                      <span className="material-symbols-outlined text-lg">description</span>
                      <span>View PDF</span>
                    </a>
                    <button
                      onClick={() => handleSavePaper(paper)}
                      className="flex h-10 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                    >
                      <span className="material-symbols-outlined text-lg">bookmark</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* AI Research Results Modal */}
      {showAIResearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl text-purple-600">psychology</span>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  AI Research Analysis
                </h2>
              </div>
              <button
                onClick={() => setShowAIResearch(false)}
                className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 80px)' }}>
              {aiResearching && (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-purple-600 border-t-transparent"></div>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    AI is analyzing papers and generating insights...
                  </p>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
                    This may take 10-30 seconds
                  </p>
                </div>
              )}

              {!aiResearching && aiResearchResults && (
                <div className="space-y-6">
                  {/* Research Query */}
                  <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-4">
                    <p className="text-sm font-medium text-purple-900 dark:text-purple-200">
                      Research Query
                    </p>
                    <p className="mt-1 text-lg font-semibold text-purple-700 dark:text-purple-300">
                      {aiResearchResults.query}
                    </p>
                  </div>

                  {/* Papers Found */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                      <span className="material-symbols-outlined text-primary">article</span>
                      Papers Analyzed ({aiResearchResults.papers?.length || 0})
                    </h3>
                    <div className="space-y-2">
                      {aiResearchResults.papers?.slice(0, 5).map((paper, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-3"
                        >
                          <p className="font-medium text-gray-900 dark:text-white">
                            {paper.title}
                          </p>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors} • {paper.year}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Summary */}
                  {aiResearchResults.summary && (
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                        <span className="material-symbols-outlined text-primary">summarize</span>
                        AI-Generated Summaries
                      </h3>
                      <div className="prose prose-sm dark:prose-invert max-w-none rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
                        <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                          {aiResearchResults.summary}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Research Insights */}
                  {aiResearchResults.insights && (
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                        <span className="material-symbols-outlined text-primary">lightbulb</span>
                        Key Insights & Trends
                      </h3>
                      <div className="rounded-lg border border-purple-200 dark:border-purple-700 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 p-4">
                        <div className="whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                          {aiResearchResults.insights}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!aiResearching && !aiResearchResults && (
                <div className="py-12 text-center">
                  <span className="material-symbols-outlined mb-4 text-6xl text-gray-400">psychology</span>
                  <p className="text-gray-600 dark:text-gray-400">
                    Click "AI Research" to analyze papers and generate insights
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResearchPapersPage;
