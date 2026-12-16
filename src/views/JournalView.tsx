import React, { useState } from 'react';
import { Edit2, Trash2, Search, Sparkles } from 'lucide-react';
import { AppState, CollectionKey } from '../types';

interface JournalViewProps {
  state: AppState;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  state,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const sortedEntries = [...state.journal].sort((a, b) => 
    (b.date + b.created).localeCompare(a.date + a.created)
  );

  const q = searchQuery.toLowerCase().trim();
  const filteredEntries = sortedEntries.filter((j) => {
    if (!q) return true;
    return (
      j.mood.toLowerCase().includes(q) ||
      (j.tags && j.tags.toLowerCase().includes(q)) ||
      j.text.toLowerCase().includes(q) ||
      j.date.toLowerCase().includes(q)
    );
  });

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'Great': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/60';
      case 'Good': return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border-teal-200/60 dark:border-teal-800/60';
      case 'Okay': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/60';
      case 'Low': return 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400 border-orange-200/60 dark:border-orange-800/60';
      case 'Rough': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200/60 dark:border-rose-800/60';
      default: return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
    }
  };

  return (
    <div className="space-y-6 text-left">
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <div className="flex items-center justify-between pb-3 mb-3 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Journal & mood
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Reflections, mindsets, and personal check-ins.
            </p>
          </div>
          <button
            onClick={() => onOpenAdd('journal')}
            className="inline-flex items-center justify-center text-center px-4 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer shadow-xs"
          >
            New entry
          </button>
        </div>

        {/* Search / Filter input */}
        <div className="relative mb-4">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries, moods, or tags..."
            className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white"
          />
        </div>

        {/* Entries List */}
        <div className="flex flex-col gap-3">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 text-xs">
              {state.journal.length === 0 ? (
                <>
                  <p className="font-semibold text-zinc-700 dark:text-zinc-300">Your journal is empty.</p>
                  <p className="text-[11px] mt-1 mb-3">Record your first entry to begin discovering your daily patterns.</p>
                  <button
                    onClick={() => onOpenAdd('journal')}
                    className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
                  >
                    Write entry
                  </button>
                </>
              ) : (
                <p>No journal entries match your filter.</p>
              )}
            </div>
          ) : (
            filteredEntries.map((j) => (
              <div
                key={j.id}
                className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 flex flex-col gap-2 group transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg border ${getMoodColor(j.mood)}`}>
                      {j.mood}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {j.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('journal', j)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('journal', j.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
                  {j.text}
                </p>

                {j.tags && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {j.tags.split(',').map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] bg-zinc-200/60 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-md font-medium"
                      >
                        #{t.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Guided Prompts Card */}
        <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-start gap-2.5 text-[11px] text-zinc-400 leading-relaxed">
          <Sparkles className="w-4 h-4 text-amber-500 flex-none mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-600 dark:text-zinc-300">Daily Prompts: </span>
            How am I feeling? What went well? What challenged me? What am I grateful for? Entries stay completely private on this device.
          </div>
        </div>
      </section>
    </div>
  );
};
