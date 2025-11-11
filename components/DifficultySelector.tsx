
import React, { useState } from 'react';
import { Difficulty } from '../types';
import { IconChevronDown } from './icons';

interface DifficultySelectorProps {
    difficulty: Difficulty;
    setDifficulty: (difficulty: Difficulty) => void;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ difficulty, setDifficulty }) => {
  const [isOpen, setIsOpen] = useState(false);
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  const handleSelect = (level: Difficulty) => {
    setDifficulty(level);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left w-full sm:w-48 mb-6 sm:mb-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-md transition-all"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="capitalize">Difficulty: {difficulty}</span>
        <IconChevronDown />
      </button>

      {isOpen && (
        <div
          className="origin-top-right absolute right-0 mt-2 w-full rounded-xl shadow-2xl bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 dark:ring-slate-700 z-10"
          role="menu"
          aria-orientation="vertical"
        >
          <div className="py-1" role="none">
            {difficulties.map((level) => (
              <button
                key={level}
                onClick={() => handleSelect(level)}
                className={`${
                  difficulty === level ? 'font-bold text-sky-600 dark:text-sky-400' : 'text-slate-700 dark:text-slate-200'
                } block w-full text-left px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 capitalize`}
                role="menuitem"
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
