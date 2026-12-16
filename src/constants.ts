import { NavigationPage } from './types';

export const NAV_ITEMS: { id: NavigationPage; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'health', label: 'My Health', icon: 'heart' },
  { id: 'habits', label: 'Habits & Routines', icon: 'check' },
  { id: 'activity', label: 'Activity & Exercise', icon: 'run' },
  { id: 'sleep', label: 'Sleep & Recovery', icon: 'moon' },
  { id: 'nutrition', label: 'Nutrition & Water', icon: 'drop' },
  { id: 'journal', label: 'Journal & Mood', icon: 'book' },
  { id: 'tasks', label: 'Tasks & Goals', icon: 'list' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
];

export const HABIT_CATEGORIES = ['Health', 'Mind', 'Work', 'Social'] as const;

export const GOAL_CATEGORIES = ['Health', 'Learning', 'Career', 'Relationships', 'Personal'] as const;

export const ACTIVITY_TYPES = ['Walking', 'Running', 'Strength', 'Cycling', 'Swimming', 'Yoga'] as const;

export const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;

export const MOODS = ['Good', 'Great', 'Okay', 'Low', 'Rough'] as const;

export const TASK_PRIORITIES = ['Medium', 'High', 'Low'] as const;
