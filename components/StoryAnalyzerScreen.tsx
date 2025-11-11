import React, { useState, useCallback } from 'react';
import { generateStory, generateStoryChallenge } from '../services/geminiService';
import { IconArrowLeft, IconFeather, IconStar, IconAlertCircle, IconCheck } from './icons';

export const StoryAnalyzerScreen: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  const [prompt, setPrompt] = useState('A cat who dreams of being an astronaut');
  const [story, setStory] = useState<string | null>(null);
  const [sentences, setSentences] = useState<string[]>([]);
  const [challenge, setChallenge] = useState<{ task: string; correctSentences: string[] } | null>(null);
  const [selectedSentences, setSelectedSentences] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'checking' | 'checked'>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    setStory(null);
    setChallenge(null);
    setSelectedSentences([]);
    setFeedback('idle');

    try {
      const generatedStory = await generateStory(prompt);
      setStory(generatedStory);

      // A simple sentence tokenizer
      const storySentences = generatedStory.match(/[^.!?]+[.!?]+/g) || [];
      setSentences(storySentences.map(s => s.trim()));
      
      const generatedChallenge = await generateStoryChallenge(generatedStory);
      setChallenge(generatedChallenge);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const toggleSentence = (sentence: string) => {
    if (feedback !== 'idle') return;
    setSelectedSentences(prev =>
      prev.includes(sentence)
        ? prev.filter(s => s !== sentence)
        : [...prev, sentence]
    );
  };

  const getSentenceStyle = (sentence: string) => {
    const isSelected = selectedSentences.includes(sentence);
    const isCorrect = challenge?.correctSentences.includes(sentence);

    if (feedback === 'checked') {
      if (isSelected && isCorrect) return 'bg-green-100 dark:bg-green-900/50 ring-2 ring-green-500'; // Correctly selected
      if (isSelected && !isCorrect) return 'bg-red-100 dark:bg-red-900/50 ring-2 ring-red-500'; // Incorrectly selected
      if (!isSelected && isCorrect) return 'bg-sky-100 dark:bg-sky-900/50 ring-2 ring-sky-500 ring-dashed'; // Missed correct answer
    }
    if (isSelected) return 'bg-sky-100 dark:bg-sky-900/50 ring-2 ring-sky-500';
    return 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700';
  };

  const resetChallenge = () => {
    setStory(null);
    setChallenge(null);
    setSelectedSentences([]);
    setFeedback('idle');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button onClick={onGoHome} className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 font-medium hover:text-sky-700 dark:hover:text-sky-300 transition-colors mb-6 active:scale-95">
        <IconArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </button>

      <div className="mb-6 border-b pb-4 border-slate-200 dark:border-slate-800">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">AI Story Analyzer</h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">Create a story with AI, then find the grammar within.</p>
      </div>

      {!story ? (
        <div className="max-w-xl mx-auto text-center">
            <IconFeather className="w-12 h-12 mx-auto text-indigo-500 mb-4"/>
            <div className="space-y-4">
                <label htmlFor="prompt" className="block text-lg font-bold text-slate-700 dark:text-slate-300">
                Enter a prompt to generate a story:
                </label>
                <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A brave knight and a friendly dragon"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner resize-none"
                rows={3}
                />
            </div>
            <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isLoading}
                className="w-full mt-4 px-6 py-4 rounded-xl bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2 shadow-lg disabled:bg-slate-400 dark:disabled:bg-slate-600 active:scale-95"
            >
                {isLoading ? <><IconStar className="w-6 h-6 animate-spin"/><span>Generating...</span></> : 'Generate Story & Challenge'}
            </button>
            {error && (
                <div className="mt-4 text-red-600 dark:text-red-400 flex items-center justify-center space-x-2">
                    <IconAlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                </div>
            )}
        </div>
      ) : (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-slate-800/50 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700/50">
                <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">{challenge?.task || 'Loading challenge...'}</h3>
                <div className="space-y-2">
                    {sentences.map((sentence, index) => (
                        <p key={index} onClick={() => toggleSentence(sentence)} className={`p-3 rounded-lg cursor-pointer transition-all duration-300 ${getSentenceStyle(sentence)}`}>
                            {sentence}
                        </p>
                    ))}
                </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
                 <button
                    onClick={() => setFeedback('checked')}
                    disabled={feedback !== 'idle' || selectedSentences.length === 0}
                    className="w-full sm:w-auto flex-1 px-6 py-3 rounded-xl bg-green-600 text-white font-bold text-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 shadow-lg disabled:bg-slate-400 dark:disabled:bg-slate-600 active:scale-95"
                >
                    <IconCheck className="w-6 h-6" />
                    <span>Check Answers</span>
                </button>
                 <button
                    onClick={resetChallenge}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-md active:scale-95"
                >
                    Create a New Story
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
