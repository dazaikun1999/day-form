export type NavigationPage = 
  | 'overview'
  | 'health'
  | 'habits'
  | 'activity'
  | 'sleep'
  | 'nutrition'
  | 'journal'
  | 'tasks'
  | 'analytics'
  | 'settings';

export interface Habit {
  id: string;
  name: string;
  cat: 'Health' | 'Mind' | 'Work' | 'Social';
  time?: string;
  created: number;
}

export interface Task {
  id: string;
  title: string;
  due?: string; // YYYY-MM-DD
  pri: 'High' | 'Medium' | 'Low';
  notes?: string;
  done: boolean;
  doneAt?: string;
  created: number;
}

export interface Goal {
  id: string;
  title: string;
  cat: 'Health' | 'Learning' | 'Career' | 'Relationships' | 'Personal';
  target: number;
  prog: number;
  due?: string;
  created: number;
}

export interface Activity {
  id: string;
  type: 'Walking' | 'Running' | 'Strength' | 'Cycling' | 'Swimming' | 'Yoga';
  min?: number;
  steps?: number;
  km?: number;
  date: string; // YYYY-MM-DD
  created: number;
}

export interface SleepSession {
  id: string;
  bed: string; // HH:MM
  wake: string; // HH:MM
  date: string; // YYYY-MM-DD (wake date)
  q: '1' | '2' | '3' | '4' | '5';
  notes?: string;
  created: number;
}

export interface WaterLog {
  id: string;
  ml: number;
  date: string; // YYYY-MM-DD
  created: number;
}

export interface Meal {
  id: string;
  name: string;
  cat: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  kcal?: number;
  date: string; // YYYY-MM-DD
  created: number;
}

export interface JournalEntry {
  id: string;
  mood: 'Great' | 'Good' | 'Okay' | 'Low' | 'Rough';
  text: string;
  tags?: string;
  date: string; // YYYY-MM-DD
  created: number;
}

export interface AppState {
  name: string;
  waterT: number;
  sleepT: number;
  stepsT: number;
  theme: 'system' | 'light' | 'dark';
  habits: Habit[];
  tasks: Task[];
  goals: Goal[];
  activity: Activity[];
  sleep: SleepSession[];
  wlogs: WaterLog[];
  meals: Meal[];
  journal: JournalEntry[];
  done: Record<string, number>;
  read: Record<string, number>;
  sbx?: boolean;
}

export type CollectionKey =
  | 'habits'
  | 'tasks'
  | 'goals'
  | 'activity'
  | 'sleep'
  | 'wlogs'
  | 'meals'
  | 'journal';
