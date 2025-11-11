import React, { useState, useMemo } from 'react';
import { LeaderboardEntry } from '../types';
import { questionBank } from '../constants';
import { IconArrowLeft, IconTrophy, IconClock, IconZap } from './icons';

interface LeaderboardScreenProps {
  onGoHome: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onGoHome }) => {
  const [activeTab, setActiveTab] = useState<'timed' | 'blitz'>('timed');

  const leaderboards: LeaderboardEntry[] = useMemo(() => {
    try {
      const data = localStorage.getItem('grammarLeaderboards');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to parse leaderboards", e);
      return [];
    }
  }, []);

  const getTopScores = (gameMode: 'timed' | 'blitz') => {
    const scoresByTopic: { [key: string]: LeaderboardEntry[] } = {};
    
    leaderboards
      .filter(entry => entry.gameMode === gameMode)
      .forEach(entry => {
        if (!scoresByTopic[entry.gameKey]) {
          scoresByTopic[entry.gameKey] = [];
        }
        scoresByTopic[entry.gameKey].push(entry);
      });

    Object.keys(scoresByTopic).forEach(gameKey => {
      scoresByTopic[gameKey].sort((a, b) => b.score - a.score || a.timestamp - b.timestamp);
    });

    return scoresByTopic;
  };

  const topScores = getTopScores(activeTab);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button onClick={onGoHome} className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 font-medium hover:text-sky-700 dark:hover:text-sky-300 transition-colors mb-6 active:scale-95">
        <IconArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </button>

      <div className="text-center mb-8">
        <IconTrophy className="w-16 h-16 mx-auto text-amber-500 mb-4" />
        <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">Leaderboards</h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">See who has the highest scores in the competitive modes.</p>
      </div>

      <div className="flex justify-center mb-8 bg-slate-200 dark:bg-slate-800 p-1.5 rounded-xl max-w-sm mx-auto">
        <button
          onClick={() => setActiveTab('timed')}
          className={`w-1/2 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg font-bold transition-colors ${activeTab === 'timed' ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow' : 'text-slate-600 dark:text-slate-300'}`}
        >
          <IconClock className="w-5 h-5" />
          <span>Timed Challenge</span>
        </button>
        <button
          onClick={() => setActiveTab('blitz')}
          className={`w-1/2 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg font-bold transition-colors ${activeTab === 'blitz' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-red-400 shadow' : 'text-slate-600 dark:text-slate-300'}`}
        >
          <IconZap className="w-5 h-5" />
          <span>Blitz Mode</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.keys(questionBank).map(gameKey => {
            const scores = topScores[gameKey] || [];
            return (
                <div key={gameKey} className="p-6 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700/50">
                    <h3 className="text-xl font-bold text-sky-600 dark:text-sky-400 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">{questionBank[gameKey].title}</h3>
                    {scores.length > 0 ? (
                        <ol className="space-y-3">
                            {scores.slice(0, 10).map((entry, index) => (
                                <li key={index} className="flex items-center justify-between text-sm p-2 rounded-md even:bg-slate-100 dark:even:bg-slate-800">
                                    <div className="flex items-center">
                                        <span className={`w-6 font-bold ${index < 3 ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'}`}>{index + 1}.</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-100">{entry.name}</span>
                                    </div>
                                    <span className="font-extrabold text-slate-900 dark:text-white">{entry.score}</span>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-slate-500 dark:text-slate-400 text-sm text-center py-4">No scores yet for this topic. Be the first!</p>
                    )}
                </div>
            )
        })}
      </div>
    </div>
  );
};
