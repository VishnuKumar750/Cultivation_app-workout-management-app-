export type CultivationPath = 'celestial' | 'demonic';

export interface User {
  _id: string;
  username: string;
  email: string;
  path: CultivationPath | null;
  currentRealm: number;
  currentLevel: number;
  totalXP: number;
  dailyXP: number;
  streakDays: number;
  lastActiveDate: string | null;
  breakthroughUnlocked: boolean;
  createdAt: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  restSeconds: number;
  xpPerSet: number;
  description: string;
  muscleGroups: string[];
}

export interface TodayWorkout {
  realm: number;
  realmName: string;
  level: number;
  levelTitle: string;
  path: CultivationPath;
  exercises: Exercise[];
  todayCompleted: boolean;
  todayLog: XPLog | null;
  totalXP: number;
  dailyXP: number;
  streakDays: number;
  breakthroughUnlocked: boolean;
}

export interface XPLog {
  _id: string;
  date: string;
  realm: number;
  level: number;
  completedExercises: { exerciseName: string; setsCompleted: number; xpEarned: number }[];
  totalXPEarned: number;
  completionBonus: number;
  streakBonus: number;
  breakthroughAttempted: boolean;
  breakthroughPassed: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: { msg: string; path: string }[];
}

export const REALM_NAMES = ['', 'Mortal', 'Adept', 'Warrior', 'Sovereign', 'Immortal'] as const;
export const REALM_COLORS = ['', '#52c278', '#7ec8e3', '#b07fe3', '#d4a843', '#e05555'] as const;
export const REALM_GLOWS = ['', 'rgba(82,194,120,0.2)', 'rgba(126,200,227,0.2)', 'rgba(176,127,227,0.2)', 'rgba(212,168,67,0.2)', 'rgba(224,85,85,0.2)'] as const;
