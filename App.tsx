import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeScreen } from './components/HomeScreen';
import { GameScreen } from './components/GameScreen';
import { AiChatModal } from './components/AiChatModal';
import { ImageAnalyzerScreen } from './components/ImageAnalyzerScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { StoryAnalyzerScreen } from './components/StoryAnalyzerScreen';
import { GameMode, Difficulty, Page, User, UserProgress } from './types';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  
  const [page, setPage] = useState<Page>('home');
  const [currentGameType, setCurrentGameType] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameMode, setGameMode] = useState<GameMode>('static');
  
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<UserProgress>({});

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    const savedUser = localStorage.getItem('grammarUser');
    const savedProgress = localStorage.getItem('grammarProgress');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const isDark = !prev;
      if (isDark) {
        document.documentElement.classList.add('dark');
        localStorage.theme = 'dark';
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.theme = 'light';
      }
      return isDark;
    });
  };

  const handleLogin = (name: string) => {
    const newUser = { name };
    setUser(newUser);
    localStorage.setItem('grammarUser', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    setProgress({});
    localStorage.removeItem('grammarUser');
    localStorage.removeItem('grammarProgress');
    setPage('home');
  };

  const updateProgress = (gameKey: string, score: number, total: number) => {
    if (!user) return;
    setProgress(prev => {
        const newProgress = { ...prev };
        if (!newProgress[gameKey]) {
            newProgress[gameKey] = { correct: 0, total: 0 };
        }
        newProgress[gameKey].correct += score;
        newProgress[gameKey].total += total;
        localStorage.setItem('grammarProgress', JSON.stringify(newProgress));
        return newProgress;
    });
  };

  const handleSelectGame = (gameType: string, mode: GameMode) => {
    setCurrentGameType(gameType);
    setGameMode(mode);
    
    if (mode === 'timed') {
        setDifficulty('medium'); 
    } else if (mode === 'blitz') {
        setDifficulty('hard');
    } else {
        setDifficulty('easy');
    }

    setPage('game');
  };

  const handleGoHome = () => {
    setCurrentGameType(null);
    setPage('home');
    setGameMode('static');
  };
  
  const handleNavigation = (targetPage: Page) => {
    setPage(targetPage);
  };

  const renderPage = () => {
    switch (page) {
      case 'game':
        return currentGameType ? (
          <GameScreen 
            gameType={currentGameType} 
            gameMode={gameMode}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            onGoHome={handleGoHome}
            user={user}
            onUpdateProgress={updateProgress}
          />
        ) : <HomeScreen onSelectGame={handleSelectGame} onNavigate={handleNavigation} />;
      case 'image-analyzer':
        return <ImageAnalyzerScreen onGoHome={handleGoHome} />;
      case 'story-analyzer':
        return <StoryAnalyzerScreen onGoHome={handleGoHome} />;
      case 'profile':
        return <ProfileScreen user={user} progress={progress} onLogin={handleLogin} onLogout={handleLogout} onGoHome={handleGoHome} />;
      case 'leaderboard':
        return <LeaderboardScreen onGoHome={handleGoHome} />;
      case 'home':
      default:
        return <HomeScreen onSelectGame={handleSelectGame} onNavigate={handleNavigation} />;
    }
  };

  return (
    <div className={`min-h-screen bg-sky-50 dark:bg-gray-900 text-slate-900 dark:text-slate-100 transition-colors duration-300`}>
      <Header 
        darkMode={darkMode} 
        toggleDarkMode={toggleDarkMode} 
        onAskAi={() => setIsAiChatOpen(true)}
        user={user}
        onNavigate={handleNavigation}
      />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-16">
        {renderPage()}
      </main>

      <AiChatModal 
        isOpen={isAiChatOpen} 
        onClose={() => setIsAiChatOpen(false)} 
      />
      
      <Footer />
    </div>
  );
}
