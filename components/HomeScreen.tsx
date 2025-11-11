import React from 'react';
import { questionBank } from '../constants';
import { GameMode, Page } from '../types';
import { IconStar, IconZap, IconBookOpen, IconClock, IconImage, IconTrophy, IconFeather } from './icons';

interface HomeScreenProps {
  onSelectGame: (gameKey: string, gameMode: GameMode) => void;
  onNavigate: (page: Page) => void;
}

const ActionButton: React.FC<{ onClick: () => void; className: string; children: React.ReactNode }> = ({ onClick, className, children }) => (
    <button
        onClick={onClick}
        className={`w-full px-4 py-3.5 rounded-xl font-bold transition-all duration-200 flex items-center justify-center space-x-2 text-base active:scale-[0.98] active:brightness-95 ${className}`}
    >
        {children}
    </button>
);

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectGame, onNavigate }) => {
  const games = Object.keys(questionBank);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white mb-2">Select Your Challenge</h2>
      <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-2xl">
        Choose a grammar topic or use one of our creative AI tools to test your skills.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {games.map(gameKey => {
          const game = questionBank[gameKey];
          return (
            <div
              key={gameKey}
              className="group p-6 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg hover:shadow-xl dark:shadow-slate-950/50 dark:hover:shadow-slate-900/80 border border-slate-200 dark:border-slate-700/50 transition-all duration-300 text-left flex flex-col"
            >
              <h3 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-2">{game.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 mb-6 flex-grow">{game.description}</p>
              
              <div className="flex flex-col gap-3">
                <ActionButton onClick={() => onSelectGame(gameKey, 'static')} className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600 shadow">
                  <span>Start Game (Standard)</span>
                </ActionButton>
                <ActionButton onClick={() => onSelectGame(gameKey, 'dynamic')} className="bg-cyan-500 text-white hover:bg-cyan-600 shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30">
                  <IconStar className="w-5 h-5" />
                  <span>Dynamic Mode (Adaptive AI)</span>
                </ActionButton>
                <ActionButton onClick={() => onSelectGame(gameKey, 'blitz')} className="bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20 hover:shadow-xl hover:shadow-red-500/30">
                  <IconZap className="w-5 h-5" />
                  <span>🔥 Blitz Mode (30s, Hard)</span>
                </ActionButton>
                <ActionButton onClick={() => onSelectGame(gameKey, 'review')} className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:shadow-emerald-600/30">
                  <IconBookOpen className="w-5 h-5" />
                  <span>📖 Review Mode (Forced Tutor)</span>
                </ActionButton>
                <ActionButton onClick={() => onSelectGame(gameKey, 'timed')} className="bg-sky-600 text-white hover:bg-sky-700 shadow-lg shadow-sky-600/20 hover:shadow-xl hover:shadow-sky-600/30">
                  <IconClock className="w-5 h-5" />
                  <span>Timed Challenge (60s)</span>
                </ActionButton>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12">
        <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white mb-6 text-center">Creative AI Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <div className="group p-6 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg hover:shadow-xl dark:shadow-slate-950/50 dark:hover:shadow-slate-900/80 border border-slate-200 dark:border-slate-700/50 transition-all duration-300 text-left flex flex-col">
                <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-2">AI Image Analyzer</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 flex-grow">Have a question about an image? Upload a photo and ask our AI to describe it, translate text, or identify objects.</p>
                <div className="mt-auto">
                    <ActionButton onClick={() => onNavigate('image-analyzer')} className="bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30">
                        <IconImage className="w-5 h-5" />
                        <span>Analyze an Image</span>
                    </ActionButton>
                </div>
            </div>
            <div className="group p-6 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg hover:shadow-xl dark:shadow-slate-950/50 dark:hover:shadow-slate-900/80 border border-slate-200 dark:border-slate-700/50 transition-all duration-300 text-left flex flex-col">
                <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">AI Story Analyzer</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 flex-grow">Give the AI a prompt to write a story, then hunt for specific grammar elements within the generated text. A fun, creative challenge!</p>
                <div className="mt-auto">
                    <ActionButton onClick={() => onNavigate('story-analyzer')} className="bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 hover:shadow-xl hover:shadow-indigo-600/30">
                        <IconFeather className="w-5 h-5" />
                        <span>Start a Grammar Hunt</span>
                    </ActionButton>
                </div>
            </div>
        </div>
      </div>
      
      <div className="mt-12 text-center">
        <button onClick={() => onNavigate('leaderboard')} className="px-8 py-4 rounded-full bg-amber-400 text-amber-900 font-extrabold text-lg hover:bg-amber-500 transition-colors shadow-xl shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/40 flex items-center justify-center space-x-3 w-full max-w-md mx-auto active:scale-95">
            <IconTrophy />
            <span>View The Leaderboards</span>
        </button>
      </div>
    </div>
  );
};
