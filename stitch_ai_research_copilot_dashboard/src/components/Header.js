import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', icon: 'neurology', label: 'Home', ariaLabel: 'Home' },
    { path: '/research', icon: 'search', label: 'Research', ariaLabel: 'Research Papers' },
    { path: '/chat', icon: 'chat', label: 'Chat', ariaLabel: 'Chat' },
    { path: '/memory', icon: 'database', label: 'Memory', ariaLabel: 'Knowledge Memory' },
    { path: '/settings', icon: 'settings', label: 'Settings', ariaLabel: 'Settings' },
  ];

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200/10 dark:border-white/10 px-4 md:px-10 py-3">
      <div className="flex items-center gap-4">
        <div className="size-6 text-primary">
          <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 6H42L36 24L42 42H6L12 24L6 6Z" fill="currentColor"></path>
          </svg>
        </div>
        <h2 className="hidden sm:block text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
          AI Research Assistant
        </h2>
      </div>
      <div className="flex gap-2">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            aria-label={item.ariaLabel}
            className={`flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 w-10 transition-colors duration-200 ${
              isActive(item.path)
                ? 'bg-primary/20 text-primary dark:bg-primary dark:text-white'
                : 'bg-transparent text-gray-500 dark:text-gray-400 hover:bg-primary/20 hover:text-primary dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
          </button>
        ))}
      </div>
    </header>
  );
};

export default Header;
