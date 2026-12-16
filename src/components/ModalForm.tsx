import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CollectionKey } from '../types';
import { today, getSleepDuration } from '../utils';
import { 
  HABIT_CATEGORIES, 
  GOAL_CATEGORIES, 
  ACTIVITY_TYPES, 
  MEAL_CATEGORIES, 
  MOODS, 
  TASK_PRIORITIES 
} from '../constants';

interface ModalFormProps {
  collection: CollectionKey | null;
  editItem?: any | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (collection: CollectionKey, data: any, id?: string) => void;
}

export const ModalForm: React.FC<ModalFormProps> = ({
  collection,
  editItem,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen && collection) {
      setError('');
      if (editItem) {
        setFormData({ ...editItem });
      } else {
        // default empty values
        const defaults: Record<string, any> = {
          date: today(),
          due: today()
        };
        if (collection === 'habits') {
          defaults.cat = 'Health';
          defaults.name = '';
          defaults.time = '';
        } else if (collection === 'tasks') {
          defaults.title = '';
          defaults.pri = 'Medium';
          defaults.notes = '';
        } else if (collection === 'goals') {
          defaults.title = '';
          defaults.cat = 'Health';
          defaults.target = '';
          defaults.prog = '';
        } else if (collection === 'activity') {
          defaults.type = 'Walking';
          defaults.min = '';
          defaults.steps = '';
          defaults.km = '';
        } else if (collection === 'sleep') {
          defaults.bed = '23:00';
          defaults.wake = '07:00';
          defaults.q = '4';
          defaults.notes = '';
        } else if (collection === 'wlogs') {
          defaults.ml = 250;
        } else if (collection === 'meals') {
          defaults.name = '';
          defaults.cat = 'Lunch';
          defaults.kcal = '';
        } else if (collection === 'journal') {
          defaults.mood = 'Good';
          defaults.text = '';
          defaults.tags = '';
        }
        setFormData(defaults);
      }
    }
  }, [isOpen, collection, editItem]);

  if (!isOpen || !collection) return null;

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let err = '';

    if (collection === 'habits') {
      if (!formData.name?.trim()) err = 'Habit name is required.';
    } else if (collection === 'tasks') {
      if (!formData.title?.trim()) err = 'Task title is required.';
    } else if (collection === 'goals') {
      if (!formData.title?.trim()) err = 'Goal title is required.';
      const tgt = Number(formData.target);
      if (isNaN(tgt) || tgt <= 0) err = 'Target must be greater than 0.';
    } else if (collection === 'activity') {
      if (!formData.date) err = 'Date is required.';
    } else if (collection === 'sleep') {
      if (!formData.bed || !formData.wake) err = 'Bedtime and wake-up time are required.';
      else if (formData.bed === formData.wake) err = 'Bedtime and wake-up cannot be identical.';
    } else if (collection === 'wlogs') {
      const ml = Number(formData.ml);
      if (isNaN(ml) || ml <= 0) err = 'Amount must be a positive number.';
    } else if (collection === 'meals') {
      if (!formData.name?.trim()) err = 'Meal name is required.';
    } else if (collection === 'journal') {
      if (!formData.text?.trim()) err = 'Reflection text is required.';
    }

    if (err) {
      setError(err);
      return;
    }

    // Process numbers
    const processed: Record<string, any> = { ...formData };
    ['min', 'steps', 'km', 'target', 'prog', 'ml', 'kcal'].forEach((numKey) => {
      if (processed[numKey] !== undefined && processed[numKey] !== '') {
        processed[numKey] = Number(processed[numKey]);
      }
    });

    onSave(collection, processed, editItem?.id);
    onClose();
  };

  const getCollectionTitle = () => {
    const map: Record<CollectionKey, string> = {
      habits: 'Habit',
      tasks: 'Task',
      goals: 'Goal',
      activity: 'Activity Session',
      sleep: 'Sleep Session',
      wlogs: 'Water Entry',
      meals: 'Meal',
      journal: 'Journal Entry'
    };
    return map[collection];
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[440px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-6 animate-up text-left"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {editItem ? 'Edit' : 'Add'} {getCollectionTitle()}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Habits Form */}
          {collection === 'habits' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Read 15 pages"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.cat || 'Health'}
                    onChange={(e) => handleChange('cat', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {HABIT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Reminder time
                  </label>
                  <input
                    type="time"
                    value={formData.time || ''}
                    onChange={(e) => handleChange('time', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Tasks Form */}
          {collection === 'tasks' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prepare presentation notes"
                  value={formData.title || ''}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Due date
                  </label>
                  <input
                    type="date"
                    value={formData.due || ''}
                    onChange={(e) => handleChange('due', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.pri || 'Medium'}
                    onChange={(e) => handleChange('pri', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {TASK_PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Optional details or sub-steps"
                  value={formData.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none resize-none"
                />
              </div>
            </>
          )}

          {/* Goals Form */}
          {collection === 'goals' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Goal Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Run 100km this month"
                  value={formData.title || ''}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.cat || 'Health'}
                    onChange={(e) => handleChange('cat', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Target value *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="100"
                    value={formData.target || ''}
                    onChange={(e) => handleChange('target', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Progress so far
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0"
                    value={formData.prog || ''}
                    onChange={(e) => handleChange('prog', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={formData.due || ''}
                    onChange={(e) => handleChange('due', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Activity Form */}
          {collection === 'activity' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Type
                  </label>
                  <select
                    value={formData.type || 'Walking'}
                    onChange={(e) => handleChange('type', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {ACTIVITY_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Minutes
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="30"
                    value={formData.min || ''}
                    onChange={(e) => handleChange('min', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Steps
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="4000"
                    value={formData.steps || ''}
                    onChange={(e) => handleChange('steps', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Distance (km)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="2.5"
                    value={formData.km || ''}
                    onChange={(e) => handleChange('km', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Sleep Form */}
          {collection === 'sleep' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Bedtime *
                  </label>
                  <input
                    type="time"
                    value={formData.bed || '23:00'}
                    onChange={(e) => handleChange('bed', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Wake-up *
                  </label>
                  <input
                    type="time"
                    value={formData.wake || '07:00'}
                    onChange={(e) => handleChange('wake', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Wake-up date *
                  </label>
                  <input
                    type="date"
                    value={formData.date || today()}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Quality rating (1-5)
                  </label>
                  <select
                    value={formData.q || '4'}
                    onChange={(e) => handleChange('q', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    <option value="5">5 — Rested & refreshed</option>
                    <option value="4">4 — Good sleep</option>
                    <option value="3">3 — Moderate</option>
                    <option value="2">2 — Restless</option>
                    <option value="1">1 — Poor sleep</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Read before bed, no caffeine after 2pm"
                  value={formData.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none resize-none"
                />
              </div>
            </>
          )}

          {/* Water Form */}
          {collection === 'wlogs' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Amount (ml) *
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={formData.ml || 250}
                  onChange={(e) => handleChange('ml', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  value={formData.date || today()}
                  onChange={(e) => handleChange('date', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Meals Form */}
          {collection === 'meals' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Meal Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oatmeal with berries and chia seeds"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.cat || 'Lunch'}
                    onChange={(e) => handleChange('cat', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {MEAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="450"
                    value={formData.kcal !== undefined ? formData.kcal : ''}
                    onChange={(e) => handleChange('kcal', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date || today()}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Journal Form */}
          {collection === 'journal' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Mood
                  </label>
                  <select
                    value={formData.mood || 'Good'}
                    onChange={(e) => handleChange('mood', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    {MOODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date || today()}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Reflection *
                </label>
                <textarea
                  rows={4}
                  placeholder="How was today? What gave you energy? What did you learn?"
                  value={formData.text || ''}
                  onChange={(e) => handleChange('text', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="gratitude, focus, workout"
                  value={formData.tags || ''}
                  onChange={(e) => handleChange('tags', e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>
            </>
          )}

          {error && (
            <p className="text-xs text-red-500 font-medium px-0.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-zinc-900 dark:bg-white dark:text-zinc-900 hover:opacity-90 transition-opacity cursor-pointer shadow-sm"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
