import React from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { AppState, CollectionKey } from '../types';
import { today, addD, sum } from '../utils';
import { ChartPanel } from '../components/ChartPanel';

interface ActivityViewProps {
  state: AppState;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const ActivityView: React.FC<ActivityViewProps> = ({
  state,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();
  const weekStart = addD(td, -7);

  const stepsToday = sum(state.activity.filter(a => a.date === td), 'steps');

  const weekActivities = state.activity.filter(a => a.date > weekStart);
  const weekMinutes = sum(weekActivities, 'min');
  const weekDistance = Number(sum(weekActivities, 'km').toFixed(1));

  const sortedActivities = [...state.activity].sort((a, b) => 
    (b.date + b.created).localeCompare(a.date + a.created)
  );

  return (
    <div className="space-y-6 text-left">
      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Steps Today */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Steps today</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1 truncate">
            {stepsToday.toLocaleString()}
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (stepsToday / (state.stepsT || 8000)) * 100)}%` }}
            />
          </div>
        </div>

        {/* 7-Day Active Minutes */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">7-day active minutes</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {weekMinutes}
          </div>
          <small className="text-[11px] text-zinc-400">total movement duration</small>
        </div>

        {/* 7-Day Distance */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">7-day distance</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {weekDistance} km
          </div>
          <small className="text-[11px] text-zinc-400">tracked distance</small>
        </div>
      </div>

      {/* 2-Column Split: Sessions & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sessions List */}
        <section className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Sessions
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Workouts and walks entered manually.
              </p>
            </div>
            <button
              onClick={() => onOpenAdd('activity')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Log session
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            {sortedActivities.length === 0 ? (
              <div className="py-10 text-center text-zinc-400 text-xs">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">No activity sessions yet.</p>
                <p className="text-[11px] mt-1 mb-3">Log steps or a workout to see summaries.</p>
                <button
                  onClick={() => onOpenAdd('activity')}
                  className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
                >
                  Log activity
                </button>
              </div>
            ) : (
              sortedActivities.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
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

        {/* Chart Panel */}
        <div className="lg:col-span-5">
          <ChartPanel state={state} fixedMetric="Health" />
        </div>
      </div>
    </div>
  );
};
