import React from 'react';
import { IconSun, IconMoon, IconStar, IconUser, IconTrophy } from './icons';
import { User, Page } from '../types';

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  onAskAi: () => void;
  user: User | null;
  onNavigate: (page: Page) => void;
}

export const Header: React.FC<HeaderProps> = ({ darkMode, toggleDarkMode, onAskAi, user, onNavigate }) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-lg bg-white/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex justify-between items-center h-16">
          <button onClick={() => onNavigate('home')}>
            <h1 className="text-xl sm:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-cyan-500">
              Grammar Games Pro
            </h1>
          </button>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <button
              onClick={onAskAi}
              className="hidden sm:flex items-center space-x-2 px-3 py-2 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-bold hover:bg-sky-200 dark:hover:bg-sky-800/80 transition-all duration-200 shadow-md"
              aria-label="Ask AI Tutor"
            >
              <IconStar className="w-4 h-4" />
              <span className="text-sm font-bold">AI Tutor</span>
            </button>
            <button
              onClick={() => onNavigate('leaderboard')}
              className="hidden sm:flex items-center space-x-2 px-3 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 shadow"
              aria-label="View Leaderboards"
            >
              <IconTrophy className="w-4 h-4" />
              <span className="text-sm font-bold">Leaders</span>
            </button>
            <button
              onClick={() => onNavigate('profile')}
              className="hidden sm:flex items-center space-x-2 pl-3 pr-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 shadow"
              aria-label="View Profile"
            >
              <IconUser className="w-4 h-4" />
              <span className="text-sm font-bold">{user ? user.name : 'Profile'}</span>
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors duration-200 shadow-inner"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
