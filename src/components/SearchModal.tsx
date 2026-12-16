import React, { useState, useEffect, useRef } from 'react';
import { Search, X, CheckCircle2, CheckSquare, Target, Activity, Moon, Droplets, BookOpen, Utensils } from 'lucide-react';
import { AppState, NavigationPage } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
  onNavigate: (page: NavigationPage) => void;
}

interface SearchResult {
  category: string;
  title: string;
  subtitle?: string;
  page: NavigationPage;
  icon: React.ReactNode;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  state,
  onNavigate
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Build searchable index
  const results: SearchResult[] = [];
  const q = query.toLowerCase().trim();

  // Habits
  state.habits.forEach((h) => {
    results.push({
      category: 'Habit',
      title: h.name,
      subtitle: `${h.cat}${h.time ? ' · ' + h.time : ''}`,
      page: 'habits',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
    });
  });

  // Tasks
  state.tasks.forEach((t) => {
    results.push({
      category: 'Task',
      title: t.title,
      subtitle: `${t.pri} Priority${t.due ? ' · Due ' + t.due : ''}${t.notes ? ' · ' + t.notes : ''}`,
      page: 'tasks',
      icon: <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
    });
  });

  // Goals
  state.goals.forEach((g) => {
    results.push({
      category: 'Goal',
      title: g.title,
      subtitle: `${g.cat} · ${g.prog}/${g.target}${g.due ? ' · By ' + g.due : ''}`,
      page: 'tasks',
      icon: <Target className="w-3.5 h-3.5 text-amber-600" />
    });
  });

  // Meals
  state.meals.forEach((m) => {
    results.push({
      category: 'Meal',
      title: m.name,
      subtitle: `${m.cat} · ${m.date}${m.kcal ? ' · ' + m.kcal + ' kcal' : ''}`,
      page: 'nutrition',
      icon: <Utensils className="w-3.5 h-3.5 text-orange-500" />
    });
  });

  // Journal
  state.journal.forEach((j) => {
    results.push({
      category: 'Journal',
      title: `${j.mood}: ${j.text.slice(0, 50)}...`,
      subtitle: `${j.date}${j.tags ? ' · #' + j.tags : ''}`,
      page: 'journal',
      icon: <BookOpen className="w-3.5 h-3.5 text-purple-500" />
    });
  });

  // Activity
  state.activity.forEach((a) => {
    results.push({
      category: 'Activity',
      title: `${a.type} workout`,
      subtitle: `${a.date} · ${a.min || 0} min · ${a.steps || 0} steps`,
      page: 'activity',
      icon: <Activity className="w-3.5 h-3.5 text-rose-500" />
    });
  });

  // Sleep
  state.sleep.forEach((s) => {
    results.push({
      category: 'Sleep',
      title: `Sleep session (${s.bed} - ${s.wake})`,
      subtitle: `${s.date} · Quality: ${s.q}/5`,
      page: 'sleep',
      icon: <Moon className="w-3.5 h-3.5 text-indigo-500" />
    });
  });

  const filtered = results.filter((r) => {
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      (r.subtitle && r.subtitle.toLowerCase().includes(q))
    );
  }).slice(0, 10);

  const handleSelect = (result: SearchResult) => {
    onNavigate(result.page);
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        role="dialog"
        aria-label="Search"
        className="w-full max-w-[540px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-up"
      >
        <div className="relative flex items-center px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 mr-3 flex-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search habits, tasks, goals, meals, journal, activity…"
            className="w-full bg-transparent text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="p-2 max-h-[380px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              No matching records found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={`${item.category}-${item.title}-${idx}`}
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <span className="flex-none p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80">
                    {item.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 text-[11px] text-zinc-400 flex items-center justify-between">
          <span>Use ↑ ↓ to navigate, Enter to jump</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
