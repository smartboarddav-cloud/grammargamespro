import React, { useState } from 'react';
import { User, UserProgress } from '../types';
import { questionBank } from '../constants';
import { IconArrowLeft, IconUser } from './icons';

interface ProfileScreenProps {
  user: User | null;
  progress: UserProgress;
  onLogin: (name: string) => void;
  onLogout: () => void;
  onGoHome: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, progress, onLogin, onLogout, onGoHome }) => {
  const [name, setName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  const overallProgress = Object.values(progress).reduce(
    (acc, topic) => {
      acc.correct += topic.correct;
      acc.total += topic.total;
      return acc;
    },
    { correct: 0, total: 0 }
  );
  
  const overallAccuracy = overallProgress.total > 0 ? (overallProgress.correct / overallProgress.total) * 100 : 0;

  if (!user) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-md mx-auto">
        <div className="text-center">
            <IconUser className="w-16 h-16 mx-auto text-slate-400 dark:text-slate-500 mb-4" />
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Create Your Profile</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">Enter your name to save progress and compete on leaderboards.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              Your Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-inner"
              placeholder="e.g., Alex"
              required
            />
          </div>
          <button type="submit" className="w-full px-6 py-3 rounded-xl bg-sky-600 text-white font-bold text-lg hover:bg-sky-700 transition-colors shadow-lg active:scale-95">
            Save & Start Learning
          </button>
        </form>
         <button onClick={onGoHome} className="mt-4 w-full text-center text-sky-600 dark:text-sky-400 font-medium hover:underline">
            Maybe later
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button onClick={onGoHome} className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 font-medium hover:text-sky-700 dark:hover:text-sky-300 transition-colors mb-6 active:scale-95">
        <IconArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </button>

      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">Welcome back, {user.name}!</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">Here's a summary of your progress.</p>
        </div>
        <button onClick={onLogout} className="mt-4 sm:mt-0 px-4 py-2 rounded-xl bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 font-bold hover:bg-red-200 dark:hover:bg-red-800/80 transition-colors shadow active:scale-95">
          Log Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-center">
        <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-500 dark:text-slate-400 uppercase font-bold">Total Questions Answered</p>
            <p className="text-4xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">{overallProgress.total}</p>
        </div>
        <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-500 dark:text-slate-400 uppercase font-bold">Overall Accuracy</p>
            <p className="text-4xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">{overallAccuracy.toFixed(1)}%</p>
        </div>
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Progress by Topic</h3>
        <div className="space-y-4">
            {Object.keys(questionBank).map(gameKey => {
                const topicProgress = progress[gameKey] || { correct: 0, total: 0 };
                const accuracy = topicProgress.total > 0 ? (topicProgress.correct / topicProgress.total) * 100 : 0;
                return (
                    <div key={gameKey} className="p-4 bg-white dark:bg-slate-800/50 rounded-xl shadow-md border border-slate-200 dark:border-slate-700/50">
                        <div className="flex justify-between items-center mb-1">
                            <h4 className="font-bold text-slate-800 dark:text-slate-100">{questionBank[gameKey].title}</h4>
                            <span className="font-semibold text-sm text-slate-600 dark:text-slate-300">{accuracy.toFixed(0)}% ({topicProgress.correct}/{topicProgress.total})</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                            <div className="bg-sky-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${accuracy}%` }}></div>
                        </div>
                    </div>
                )
            })}
        </div>
      </div>
    </div>
  );
};
