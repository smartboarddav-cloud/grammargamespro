import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { questionBank } from '../constants';
import { GameMode, Difficulty, Question, User, LeaderboardEntry } from '../types';
import { generateDynamicQuestions, getExplanation, generateTextToSpeech } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audio';
import { DifficultySelector } from './DifficultySelector';
import { IconStar, IconAlertCircle, IconArrowLeft, IconCheck, IconBookOpen, IconVolume2 } from './icons';

interface GameScreenProps {
  gameType: string;
  gameMode: GameMode;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  onGoHome: () => void;
  user: User | null;
  onUpdateProgress?: (gameKey: string, score: number, total: number) => void;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Create a single AudioContext instance
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

export const GameScreen: React.FC<GameScreenProps> = ({ gameType, gameMode, difficulty, setDifficulty, onGoHome, user, onUpdateProgress }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<{ id: string | null; loading: boolean }>({ id: null, loading: false });

  const TIMED_TIME = 60;
  const BLITZ_TIME = 30;
  const MAX_TIME = gameMode === 'blitz' ? BLITZ_TIME : TIMED_TIME;
  const QUESTION_COUNT = gameMode === 'blitz' ? 10 : 5;
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const totalQuestionsAnswered = React.useRef(0);
  const correctQuestionsAnswered = React.useRef(0);

  const gameData = useMemo(() => questionBank[gameType], [gameType]);
  const currentQuestion = questions[currentQuestionIndex];

  useEffect(() => {
    if (gameFinished && onUpdateProgress && totalQuestionsAnswered.current > 0) {
      onUpdateProgress(gameType, correctQuestionsAnswered.current, totalQuestionsAnswered.current);

      if (user && (gameMode === 'timed' || gameMode === 'blitz')) {
        try {
          const leaderboards: LeaderboardEntry[] = JSON.parse(localStorage.getItem('grammarLeaderboards') || '[]');
          const newEntry: LeaderboardEntry = {
            name: user.name,
            score,
            gameKey: gameType,
            gameMode,
            timestamp: Date.now()
          };
          leaderboards.push(newEntry);
          localStorage.setItem('grammarLeaderboards', JSON.stringify(leaderboards));
        } catch (e) {
          console.error("Failed to update leaderboards", e);
        }
      }
    }
  }, [gameFinished, onUpdateProgress, gameType, score, user, gameMode]);

  const resetGameState = useCallback((isNewGame = false) => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setExplanation(null);
    setIsExplaining(false);
    setScore(0);
    setGameFinished(false);
    setGenerationError(null);
    
    if (gameMode === 'timed' || gameMode === 'blitz') {
      setTimeLeft(MAX_TIME);
    } else {
      setTimeLeft(null);
    }

    if (isNewGame) {
      totalQuestionsAnswered.current = 0;
      correctQuestionsAnswered.current = 0;
    }
  }, [gameMode, MAX_TIME]);

  const generateAndSetQuestions = useCallback(async () => {
    setIsLoadingQuestions(true);
    setGenerationError(null);
    setQuestions([]);
    
    let effectiveDifficulty = gameMode === 'blitz' ? 'hard' : difficulty;
    const total = totalQuestionsAnswered.current;
    const correct = correctQuestionsAnswered.current;
    let performance = total > 0 ? correct / total : 0;
    const exampleQuestion = JSON.stringify(gameData[effectiveDifficulty][0]);

    try {
        const newQuestions = await generateDynamicQuestions(gameData.title, exampleQuestion, effectiveDifficulty, gameMode, performance, QUESTION_COUNT);
        setQuestions(newQuestions); 
        resetGameState();
    } catch (error) {
        console.error("Error generating questions:", error);
        setGenerationError(error instanceof Error ? error.message : "An unknown error occurred.");
    } finally {
        setIsLoadingQuestions(false);
    }
  }, [difficulty, gameMode, gameData, QUESTION_COUNT, resetGameState]);
  
  useEffect(() => {
    if (gameMode === 'dynamic' || gameMode === 'timed' || gameMode === 'blitz') {
      generateAndSetQuestions();
    } else {
      const newQuestions = shuffleArray([...gameData[difficulty]]);
      setQuestions(newQuestions.slice(0, 10));
      resetGameState(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameType, difficulty, gameMode, gameData]);
  
  useEffect(() => {
    if ((gameMode !== 'timed' && gameMode !== 'blitz') || timeLeft === null || gameFinished) return;
    if (timeLeft <= 0) {
      setGameFinished(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => (prev ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [gameMode, timeLeft, gameFinished]);

  const handleSpeak = useCallback(async (text: string, id: string) => {
    if (isSpeaking.loading) return;
    setIsSpeaking({ id, loading: true });
    try {
        const base64Audio = await generateTextToSpeech(text);
        const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
        source.onended = () => setIsSpeaking({ id: null, loading: false });
    } catch(error) {
        console.error("TTS Error:", error);
        setIsSpeaking({ id: null, loading: false });
    }
  }, [isSpeaking.loading]);

  const generateExplanation = useCallback(async (isCorrectAnswer: boolean) => {
    if (!currentQuestion || !selectedAnswer) return;
    setIsExplaining(true);
    setExplanation(null);
    try {
        const aiExplanation = await getExplanation(gameData.title, currentQuestion, selectedAnswer, isCorrectAnswer, gameMode === 'review');
        setExplanation(aiExplanation);
    } catch (error) {
        setExplanation(error instanceof Error ? error.message : "Could not load explanation.");
    } finally {
        setIsExplaining(false);
    }
  }, [currentQuestion, selectedAnswer, gameData.title, gameMode]);

  const handleNextQuestion = () => {
    setExplanation(null);
    setIsExplaining(false);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setFeedback(null);
    } else {
      setGameFinished(true);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (feedback) return;
    setSelectedAnswer(option);
    const isCorrect = option === currentQuestion.answer;
    
    totalQuestionsAnswered.current += 1;
    
    if (isCorrect) {
      correctQuestionsAnswered.current += 1;
      setScore(prev => prev + 1);
      setFeedback({ type: 'correct', message: 'Correct! Great job.' });
    } else {
      setFeedback({ type: 'incorrect', message: `The correct answer was: ${currentQuestion.answer}` });
    }
    
    if (gameMode === 'timed' || gameMode === 'blitz') {
      setTimeout(handleNextQuestion, 500); 
    } else if (gameMode === 'review') {
        generateExplanation(isCorrect);
    }
  };

  const handleRestart = () => {
    if (gameMode === 'dynamic' || gameMode === 'timed' || gameMode === 'blitz') {
      generateAndSetQuestions();
    } else {
      const newQuestions = shuffleArray([...gameData[difficulty]]);
      setQuestions(newQuestions.slice(0, 10));
      resetGameState(true);
    }
  };
  
  const totalQuestionsInGame = questions.length || 10;
  const currentAccuracy = totalQuestionsAnswered.current > 0 
    ? (correctQuestionsAnswered.current / totalQuestionsAnswered.current) * 100 
    : 0;

  if (isLoadingQuestions) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <IconStar className="w-12 h-12 text-cyan-500 animate-pulse mb-4" />
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200">
          ✨ Generating Adaptive Questions...
        </h2>
      </div>
    );
  }

  if (generationError) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <IconAlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4 max-w-md">
          {generationError}
        </h2>
        <button
          onClick={handleRestart}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-colors shadow-lg active:scale-95"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!currentQuestion && !gameFinished) {
    return <div className="p-8 text-center">Loading game data...</div>;
  }

  const modeHeader: {[key in GameMode]: string} = {
      static: 'Standard Practice',
      dynamic: 'Adaptive Mode',
      timed: `Timed Challenge (${TIMED_TIME}s)`,
      blitz: `🔥 Blitz Challenge (${BLITZ_TIME}s)`,
      review: '📖 Review & Learn Mode'
  };

  const isExplanationForced = gameMode === 'review';

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button onClick={onGoHome} className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 font-medium hover:text-sky-700 dark:hover:text-sky-300 transition-colors mb-6 active:scale-95">
        <IconArrowLeft className="w-5 h-5" />
        <span>Back to Topics</span>
      </button>

      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">{gameData.title}</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-semibold">
            {modeHeader[gameMode]} | Question {currentQuestionIndex + 1} of {totalQuestionsInGame}
          </p>
        </div>
        {gameMode !== 'timed' && gameMode !== 'blitz' && <DifficultySelector difficulty={difficulty} setDifficulty={setDifficulty} />}
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 text-center">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Score</p>
            <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">{score}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Accuracy</p>
            <p className="text-3xl font-extrabold text-slate-800 dark:text-slate-200">{currentAccuracy.toFixed(0)}%</p>
        </div>
        {(gameMode === 'timed' || gameMode === 'blitz') && (
             <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/40 shadow-lg border border-red-200 dark:border-red-700/50 col-span-2 sm:col-span-1">
                <p className="text-xs text-red-600 dark:text-red-400 uppercase font-bold">Time Left</p>
                <p className={`text-3xl font-extrabold ${timeLeft !== null && timeLeft <= 10 && timeLeft % 2 === 0 ? 'text-red-600 animate-pulse' : 'text-red-800 dark:text-red-200'}`}>
                    {timeLeft}
                </p>
            </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800/50 p-6 sm:p-10 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700/50">
        {gameFinished ? (
          <div className="text-center">
            <h3 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
                {gameMode === 'blitz' ? 'BLITZ COMPLETE!' : 'Session Finished!'}
            </h3>
            <p className="text-2xl text-slate-700 dark:text-slate-300 mb-8">
              Final Score: 
              <span className="font-extrabold text-sky-600 dark:text-sky-400"> {score} / {totalQuestionsAnswered.current}</span>
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={handleRestart}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-colors flex items-center justify-center space-x-2 shadow-lg active:scale-95"
              >
                <IconStar />
                <span>Play New Set</span>
              </button>
              <button
                onClick={onGoHome}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-md active:scale-95"
              >
                Back to Topics
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start gap-4">
                <p className="flex-1 text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 mb-8 leading-relaxed" style={{ minHeight: '60px' }}>
                    {currentQuestion.question}
                </p>
                <button 
                    onClick={() => handleSpeak(currentQuestion.question, 'question')}
                    disabled={isSpeaking.loading}
                    className="p-3 rounded-full text-slate-500 dark:text-slate-400 hover:bg-sky-100 dark:hover:bg-sky-900/50 hover:text-sky-600 dark:hover:text-sky-400 transition-colors disabled:opacity-50 disabled:cursor-wait"
                    aria-label="Read question aloud"
                >
                    {isSpeaking.loading && isSpeaking.id === 'question' ? <IconStar className="w-6 h-6 animate-spin" /> : <IconVolume2 className="w-6 h-6"/>}
                </button>
            </div>
            <div className="flex flex-col space-y-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                let buttonClass = "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600";
                
                if (feedback && isSelected && feedback.type === 'correct') {
                  buttonClass = "bg-green-100 dark:bg-green-900/50 border-green-500 text-green-800 dark:text-green-200 shadow-inner ring-2 ring-green-500";
                } else if (feedback && isSelected && feedback.type === 'incorrect') {
                  buttonClass = "bg-red-100 dark:bg-red-900/50 border-red-500 text-red-800 dark:text-red-200 shadow-inner ring-2 ring-red-500";
                } else if (feedback && option === currentQuestion.answer) {
                  buttonClass = "bg-green-100 dark:bg-green-900/50 border-green-500 text-green-800 dark:text-green-200 ring-1 ring-green-500";
                } else if (feedback) {
                  buttonClass = "bg-slate-100 dark:bg-slate-700 opacity-60 cursor-not-allowed";
                } else if (isSelected) {
                    buttonClass = "bg-sky-100 dark:bg-sky-700/50 ring-2 ring-sky-500 border-sky-500 text-sky-800 dark:text-sky-100";
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={!!feedback}
                    className={`w-full p-5 rounded-xl text-left text-lg font-medium transition-all duration-200 border-2 border-transparent shadow-sm active:scale-[0.99] active:brightness-95 ${buttonClass}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {feedback && (gameMode !== 'timed' && gameMode !== 'blitz') && (
              <div className="mt-8">
                <div className={`flex items-center space-x-2 text-lg font-bold mb-4 ${feedback.type === 'correct' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {feedback.type === 'correct' ? <IconCheck className="w-6 h-6" /> : <IconAlertCircle className="w-6 h-6" />}
                  <span>{feedback.message}</span>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 min-h-[52px]">
                  <div>
                    {feedback.type === 'incorrect' && !isExplanationForced && !explanation && (
                      <button
                        onClick={() => generateExplanation(false)}
                        disabled={isExplaining}
                        className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 font-bold hover:bg-cyan-200 dark:hover:bg-cyan-800/80 transition-colors disabled:opacity-50 shadow active:scale-95"
                      >
                        <IconStar className="w-4 h-4" />
                        <span>{isExplaining ? 'Tutor is thinking...' : 'Explain Why (AI)'}</span>
                      </button>
                    )}
                  </div>
                  
                  <div>
                    {((feedback.type === 'correct' && !isExplanationForced) || explanation) && (
                      <button
                        onClick={handleNextQuestion}
                        className="px-8 py-3 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-colors shadow-lg w-full sm:w-auto active:scale-95"
                      >
                        {currentQuestionIndex === questions.length - 1 ? 'Finish Game' : 'Next Question'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {explanation && (
              <div className="mt-6 p-5 rounded-xl bg-sky-100/50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-800/50 shadow-inner">
                <div className="flex justify-between items-start">
                    <p className="font-bold text-sky-700 dark:text-sky-300 mb-2 flex items-center space-x-2">
                        <IconStar className="w-4 h-4" />
                        <span>AI Tutor Insight:</span>
                    </p>
                    <button 
                        onClick={() => handleSpeak(explanation, 'explanation')}
                        disabled={isSpeaking.loading}
                        className="p-2 -mt-1 -mr-1 rounded-full text-slate-500 dark:text-slate-400 hover:bg-sky-200 dark:hover:bg-sky-800/60 hover:text-sky-600 dark:hover:text-sky-400 transition-colors disabled:opacity-50 disabled:cursor-wait"
                        aria-label="Read explanation aloud"
                    >
                        {isSpeaking.loading && isSpeaking.id === 'explanation' ? <IconStar className="w-5 h-5 animate-spin" /> : <IconVolume2 className="w-5 h-5"/>}
                    </button>
                </div>
                <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{explanation}</p>
              </div>
            )}

            {isExplanationForced && feedback && isExplaining && (
              <div className="mt-6 p-5 text-center rounded-xl bg-sky-100/50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-800/50 shadow-inner">
                <IconBookOpen className="w-6 h-6 mx-auto text-sky-600 dark:text-sky-400 animate-spin mb-2"/>
                <p className='text-slate-700 dark:text-slate-200 font-medium'>
                  Generating structured review...
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
