import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import api from '../services/api';

const KnowledgeMemoryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [savedPapers, setSavedPapers] = useState([]);
  const [stats, setStats] = useState({ total: 0, lastUpdated: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch saved papers and stats on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch saved papers from papers API
        const papersResponse = await api.getAllPapers(100);
        const papers = papersResponse || [];
        setSavedPapers(papers);
        
        // Calculate stats from papers
        const total = papers.length;
        const lastUpdated = papers.length > 0 
          ? papers.reduce((latest, paper) => {
              const paperDate = new Date(paper.saved_date || paper.published_date);
              return paperDate > latest ? paperDate : latest;
            }, new Date(0))
          : null;
        
        setStats({ 
          total, 
          lastUpdated: lastUpdated ? lastUpdated.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          }) : null 
        });
      } catch (err) {
        setError('Failed to load saved papers');
        console.error('Error loading saved papers:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleDeletePaper = async (paperId) => {
    if (!window.confirm('Are you sure you want to remove this paper?')) return;
    
    try {
      await api.deletePaper(paperId);
      const updatedPapers = savedPapers.filter(p => p.id !== paperId);
      setSavedPapers(updatedPapers);
      
      // Recalculate stats
      const total = updatedPapers.length;
      const lastUpdated = updatedPapers.length > 0 
        ? updatedPapers.reduce((latest, paper) => {
            const paperDate = new Date(paper.saved_date || paper.published_date);
            return paperDate > latest ? paperDate : latest;
          }, new Date(0))
        : null;
      
      setStats({ 
        total, 
        lastUpdated: lastUpdated ? lastUpdated.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        }) : null 
      });
    } catch (err) {
      console.error('Error deleting paper:', err);
      alert('Failed to delete paper');
    }
  };

  // Filter papers based on search
  const filteredPapers = savedPapers.filter(paper =>
    paper.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    paper.authors?.some(a => a.toLowerCase().includes(searchQuery.toLowerCase())) ||
    paper.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-12 lg:px-20 xl:px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1 gap-6">
            <Header />
            
            <main className="flex flex-col gap-6 p-4">
              {/* Page Heading */}
              <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex min-w-72 flex-col gap-2">
                  <p className="text-slate-900 dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                    Knowledge Memory
                  </p>
                  <p className="text-slate-500 dark:text-[#92a0c9] text-base font-normal leading-normal">
                    A centralized dashboard for all your saved research papers.
                  </p>
                </div>
                <button className="flex items-center justify-center gap-2 px-4 py-2 h-10 bg-primary text-white rounded-lg text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors">
                  <span className="material-symbols-outlined text-base">add_circle</span>
                  <span>Add New Paper</span>
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-1 flex-col gap-2 rounded-xl p-6 border border-gray-200 dark:border-[#323f67] bg-white dark:bg-[#192033]">
                  <p className="text-slate-600 dark:text-gray-300 text-base font-medium leading-normal">
                    Total Papers Stored
                  </p>
                  <p className="text-slate-900 dark:text-white tracking-light text-3xl font-bold leading-tight">
                    {loading ? '...' : stats.total || 0}
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-2 rounded-xl p-6 border border-gray-200 dark:border-[#323f67] bg-white dark:bg-[#192033]">
                  <p className="text-slate-600 dark:text-gray-300 text-base font-medium leading-normal">
                    Last Updated
                  </p>
                  <p className="text-slate-900 dark:text-white tracking-light text-3xl font-bold leading-tight">
                    {loading ? '...' : stats.lastUpdated || 'Never'}
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div>
                <label className="flex flex-col min-w-40 h-12 w-full">
                  <div className="flex w-full flex-1 items-stretch rounded-lg h-full shadow-sm">
                    <div className="text-[#92a0c9] flex border border-r-0 border-gray-300 dark:border-[#323f67] bg-gray-50 dark:bg-[#232c48] items-center justify-center pl-4 rounded-l-lg">
                      <span className="material-symbols-outlined text-xl">search</span>
                    </div>
                    <input
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-800 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-300 dark:border-[#323f67] bg-white dark:bg-[#232c48] h-full placeholder:text-slate-400 dark:placeholder:text-[#92a0c9] px-4 text-base font-normal leading-normal"
                      placeholder="Search by title or topic..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </label>
              </div>

              {/* Saved Papers List */}
              <div className="space-y-4">
                <h3 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  Saved Papers
                </h3>

                {/* Loading State */}
                {loading && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                      <p className="mt-4 text-gray-600 dark:text-gray-400">Loading saved papers...</p>
                    </div>
                  </div>
                )}

                {/* Error State */}
                {error && (
                  <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                    <p className="text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}

                {/* No Papers */}
                {!loading && !error && filteredPapers.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <span className="material-symbols-outlined mb-4 text-6xl text-gray-400">bookmark_border</span>
                    <p className="text-lg text-gray-600 dark:text-gray-400">No saved papers yet</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">Start saving papers from the search page</p>
                  </div>
                )}

                {/* Papers List */}
                <div className="space-y-3">
                  {!loading && filteredPapers.map((paper) => (
                    <div
                      key={paper.id}
                      className="flex flex-col gap-3 rounded-xl border border-gray-200 dark:border-[#323f67] bg-white dark:bg-[#192033] p-6 transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                            {paper.title}
                          </h4>
                          <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
                            {Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors} • {paper.year}
                          </p>
                        </div>
                        {paper.topics && paper.topics[0] && (
                          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary dark:bg-primary/20">
                            {paper.topics[0]}
                          </span>
                        )}
                      </div>
                      
                      {paper.notes && (
                        <p className="text-sm text-slate-700 dark:text-gray-300 italic">
                          Note: {paper.notes}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-slate-500 dark:text-gray-400">
                          Saved {paper.saved_at ? new Date(paper.saved_at).toLocaleDateString() : 'Recently'}
                        </span>
                        <div className="flex gap-2">
                          <a
                            href={paper.pdf_url || paper.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
                          >
                            <span className="material-symbols-outlined text-lg mr-1">open_in_new</span>
                            Open
                          </a>
                          <a
                            href={paper.pdf_url || paper.url}
                            download
                            className="flex items-center justify-center rounded-lg border border-gray-300 dark:border-[#323f67] bg-white dark:bg-[#232c48] px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-[#1a2233]"
                            title="Download PDF"
                          >
                            <span className="material-symbols-outlined text-lg">download</span>
                          </a>
                          <button
                            onClick={() => handleDeletePaper(paper.id)}
                            className="flex items-center justify-center rounded-lg border border-gray-300 dark:border-[#323f67] bg-white dark:bg-[#232c48] px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-[#1a2233]"
                          >
                            <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Load More */}
              <div className="flex justify-center pt-4">
                <button className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 dark:border-[#323f67] bg-white dark:bg-[#232c48] px-6 text-base font-medium text-slate-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-[#1a2233]">
                  <span>Load More</span>
                  <span className="material-symbols-outlined">expand_more</span>
                </button>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeMemoryPage;
