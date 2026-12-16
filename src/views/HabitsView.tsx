import React from 'react';
import { Plus, Check, Edit2, Trash2 } from 'lucide-react';
import { AppState, Habit, CollectionKey } from '../types';
import { today, addD, calculateStreak, isHabitDoneToday } from '../utils';

interface HabitsViewProps {
  state: AppState;
  onToggleHabit: (habitId: string) => void;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  state,
  onToggleHabit,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();
  const total = state.habits.length;
  const doneToday = state.habits.filter(h => isHabitDoneToday(h, state.done)).length;

  // 7-day completion calculation
  const sevenDaysCheckins = [0, 1, 2, 3, 4, 5, 6].reduce((acc, offset) => {
    const targetDate = addD(td, -offset);
    const dayDone = state.habits.filter(h => state.done[`${h.id}|${targetDate}`]).length;
    return acc + dayDone;
  }, 0);

  const sevenDayRate = total > 0 
    ? Math.round((sevenDaysCheckins / (total * 7)) * 100)
    : 0;

  const streaks = state.habits.map(h => calculateStreak(h, state.done));
  const bestStreak = streaks.length > 0 ? Math.max(0, ...streaks) : 0;

  return (
    <div className="space-y-6 text-left">
      {/* 3 Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Today</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {doneToday} / {total}
          </div>
          <small className="text-[11px] text-zinc-400">habits completed today</small>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Last 7 days completion</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {sevenDayRate}%
          </div>
          <small className="text-[11px] text-zinc-400">consistency score</small>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Best current streak</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {bestStreak} days
          </div>
          <small className="text-[11px] text-zinc-400">active habit streak</small>
        </div>
      </div>

      {/* Habits & Routines Full List */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <div className="flex items-center justify-between pb-3 mb-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Habits & routines
            </h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Consistent daily practice builds identity.
            </p>
          </div>
          <button
            onClick={() => onOpenAdd('habits')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add habit
          </button>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          {state.habits.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 text-xs">
              <p className="font-semibold text-zinc-700 dark:text-zinc-300">No habits added yet.</p>
              <p className="text-[11px] mt-1 mb-3">Create a habit with a category and optional reminder time.</p>
              <button
                onClick={() => onOpenAdd('habits')}
                className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
              >
                Add habit
              </button>
            </div>
          ) : (
            state.habits.map((h) => {
              const done = isHabitDoneToday(h, state.done);
              const currentStreak = calculateStreak(h, state.done);

              return (
                <div
                  key={h.id}
                  className="flex items-center gap-3.5 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                >
                  <button
                    onClick={() => onToggleHabit(h.id)}
                    aria-label={done ? `Unmark ${h.name}` : `Mark ${h.name}`}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer flex-none ${
                      done
                        ? 'bg-zinc-950 border-zinc-950 text-white dark:bg-white dark:border-white dark:text-zinc-950 shadow-xs'
                        : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 hover:border-zinc-500'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-[13px] font-semibold truncate ${
                        done ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'
                      }`}>
                        {h.name}
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-medium">
                        {h.cat}
                      </span>
                    </div>

                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {h.time ? `${h.time} · ` : ''}{currentStreak}-day streak
                    </div>

                    {/* 7-day Dot Grid */}
                    <div className="flex items-center gap-1 mt-2" aria-label="Last 7 days history">
                      {[6, 5, 4, 3, 2, 1, 0].map((offset) => {
                        const targetDate = addD(td, -offset);
                        const isRecorded = !!state.done[`${h.id}|${targetDate}`];
                        return (
                          <span
                            key={offset}
                            title={`${targetDate}: ${isRecorded ? 'Completed' : 'Missed'}`}
                            className={`w-2 h-2 rounded-[3px] transition-colors ${
                              isRecorded
                                ? 'bg-[#80A98D]'
                                : 'bg-zinc-200 dark:bg-zinc-700/80'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('habits', h)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                      title="Edit habit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('habits', h.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Delete habit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
