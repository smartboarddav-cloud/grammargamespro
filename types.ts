export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'static' | 'dynamic' | 'timed' | 'blitz' | 'review';
export type Page = 'home' | 'game' | 'image-analyzer' | 'profile' | 'leaderboard' | 'story-analyzer';

export interface Question {
  type: string;
  question: string;
  options: string[];
  answer: string;
}

export interface GameTopic {
  title: string;
  description: string;
  easy: Question[];
  medium: Question[];
  hard: Question[];
}

export interface QuestionBank {
  [key: string]: GameTopic;
}

export interface User {
  name: string;
}

export interface TopicProgress {
  correct: number;
  total: number;
}

export interface UserProgress {
  [gameKey: string]: TopicProgress;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  gameKey: string;
  gameMode: 'timed' | 'blitz';
  timestamp: number;
}
