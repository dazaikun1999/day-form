import React from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { AppState, CollectionKey } from '../types';
import { today, sum, getSleepDuration, fmt } from '../utils';

interface HealthViewProps {
  state: AppState;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const HealthView: React.FC<HealthViewProps> = ({
  state,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();

  const stepsToday = sum(state.activity.filter(a => a.date === td), 'steps');
  const activeMinsToday = sum(state.activity.filter(a => a.date === td), 'min');
  const waterToday = sum(state.wlogs.filter(w => w.date === td), 'ml');

  const sortedSleep = [...state.sleep].sort((a, b) => (b.date + b.created).localeCompare(a.date + a.created));
  const lastSleep = sortedSleep[0];
  const lastSleepDur = lastSleep ? getSleepDuration(lastSleep) : 0;

  const sortedActivity = [...state.activity].sort((a, b) => (b.date + b.created).localeCompare(a.date + a.created));
  const sortedMeals = [...state.meals].sort((a, b) => (b.date + b.created).localeCompare(a.date + a.created));

  return (
    <div className="space-y-6 text-left">
      {/* 4 Health Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Steps Today */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Steps today</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1 truncate">
            {stepsToday.toLocaleString()}
          </div>
          <small className="text-[11px] text-zinc-400">
            Target {state.stepsT.toLocaleString()}
          </small>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (stepsToday / (state.stepsT || 8000)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Active Minutes */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Active minutes</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {activeMinsToday}
          </div>
          <small className="text-[11px] text-zinc-400">
            Logged today
          </small>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (activeMinsToday / 45) * 100)}%` }}
            />
          </div>
        </div>

        {/* Water */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Water</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {waterToday} ml
          </div>
          <small className="text-[11px] text-zinc-400">
            Target {state.waterT} ml
          </small>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                waterToday >= state.waterT ? 'bg-emerald-600' : 'bg-zinc-900 dark:bg-white'
              }`}
              style={{ width: `${Math.min(100, (waterToday / (state.waterT || 2000)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Last Sleep */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Last sleep</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {lastSleep ? fmt(lastSleepDur) : '—'}
          </div>
          <small className="text-[11px] text-zinc-400">
            Target {state.sleepT}h
          </small>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
              style={{ width: `${lastSleep ? Math.min(100, (lastSleepDur / (state.sleepT * 60)) * 100) : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2-Column Split: Recent Activity & Recent Meals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Recent Activity */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Recent activity
            </h2>
            <button
              onClick={() => onOpenAdd('activity')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {sortedActivity.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 text-xs">
                Log a walk or workout to see summaries here.
              </div>
            ) : (
              sortedActivity.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                      {a.type} · {a.min || 0} min
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {a.date} · {a.steps || 0} steps{a.km ? ` · ${a.km} km` : ''} · manual entry
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('activity', a)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('activity', a.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Meals */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Recent meals
            </h2>
            <button
              onClick={() => onOpenAdd('meals')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {sortedMeals.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 text-xs">
                Record a meal to track your daily nutrition.
              </div>
            ) : (
              sortedMeals.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {m.name}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {m.cat} · {m.date}{m.kcal ? ` · ${m.kcal} kcal` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('meals', m)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('meals', m.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <p className="text-[11px] text-zinc-400">
        All measurements are entered manually. No devices are connected.
      </p>
    </div>
  );
};
