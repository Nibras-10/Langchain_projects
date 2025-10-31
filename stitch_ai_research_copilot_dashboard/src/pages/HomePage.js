import React, { useState } from 'react';
import Header from '../components/Header';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const recentTopics = [
    'Quantum Computing Applications',
    'The History of Artificial Intelligence',
    'CRISPR Gene Editing Ethics',
    'Advances in Renewable Energy Storage',
    'The Impact of Social Media on Mental Health',
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    // TODO: Implement search functionality when backend is ready
    console.log('Searching for:', searchQuery);
  };

  return (
    <div className="flex h-full grow flex-col">
      <div className="flex flex-1 justify-center py-5">
        <div className="flex w-full max-w-[960px] flex-1 flex-col px-4 sm:px-6 md:px-8">
          <Header />
          
          <main className="flex flex-col items-center py-16 md:py-24">
            {/* Headline Text */}
            <h1 className="text-gray-900 dark:text-white tracking-tight text-[32px] sm:text-4xl font-bold leading-tight px-4 text-center pb-6 pt-6">
              AI Research Assistant
            </h1>

            {/* Search Bar */}
            <div className="w-full max-w-2xl px-4 py-3">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <label className="flex flex-col min-w-40 h-12 w-full">
                  <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
                    <div className="text-gray-400 dark:text-gray-500 flex border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 items-center justify-center pl-4 rounded-l-lg border-r-0">
                      <span className="material-symbols-outlined">search</span>
                    </div>
                    <input
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 h-full placeholder:text-gray-400 dark:placeholder:text-gray-500 px-4 rounded-l-none border-l-0 pl-2 text-base font-normal leading-normal"
                      placeholder="Enter a research topic, question, or keyword..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </label>
                
                {/* Start Research Button */}
                <div className="flex justify-center">
                  <button
                    type="submit"
                    className="flex w-full sm:w-auto min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-primary text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-colors duration-200"
                  >
                    <span className="truncate">Start Research</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Research Section */}
            <div className="w-full max-w-2xl mt-16">
              <h2 className="text-gray-900 dark:text-white text-xl sm:text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5 text-center">
                Recent Research
              </h2>
              
              {/* Recent Topics List */}
              <div className="mt-4 px-4 space-y-3 text-center">
                {recentTopics.map((topic, index) => (
                  <a
                    key={index}
                    href="#"
                    className="block text-primary hover:underline text-base py-2 rounded-lg transition-colors duration-200 dark:text-indigo-400 dark:hover:text-indigo-300"
                    onClick={(e) => {
                      e.preventDefault();
                      setSearchQuery(topic);
                    }}
                  >
                    {topic}
                  </a>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
