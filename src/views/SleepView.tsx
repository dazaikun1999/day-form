import React from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { AppState, CollectionKey } from '../types';
import { today, addD, getSleepDuration, fmt } from '../utils';
import { ChartPanel } from '../components/ChartPanel';

interface SleepViewProps {
  state: AppState;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const SleepView: React.FC<SleepViewProps> = ({
  state,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();
  const weekStart = addD(td, -7);

  const weekSleeps = state.sleep.filter(s => s.date > weekStart);
  const avgMins = weekSleeps.length > 0
    ? weekSleeps.reduce((acc, s) => acc + getSleepDuration(s), 0) / weekSleeps.length
    : 0;

  const sortedSleep = [...state.sleep].sort((a, b) => 
    (b.date + b.created).localeCompare(a.date + a.created)
  );

  return (
    <div className="space-y-6 text-left">
      {/* 2 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">7-day average</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {weekSleeps.length > 0 ? fmt(avgMins) : '—'}
          </div>
          <small className="text-[11px] text-zinc-400">
            {weekSleeps.length > 0
              ? `${avgMins >= state.sleepT * 60 ? 'At or above' : 'Below'} your ${state.sleepT}h target`
              : 'No records this week'}
          </small>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <small className="text-xs text-zinc-500 font-medium">Nights logged (7 days)</small>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 my-1">
            {weekSleeps.length}
          </div>
          <small className="text-[11px] text-zinc-400">recorded sleep sessions</small>
        </div>
      </div>

      {/* 2-Column Split: Sessions & Recovery Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sessions List */}
        <section className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Sleep sessions
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Overnight intervals are computed automatically.
              </p>
            </div>
            <button
              onClick={() => onOpenAdd('sleep')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Log sleep
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            {sortedSleep.length === 0 ? (
              <div className="py-10 text-center text-zinc-400 text-xs">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">No sleep logged yet.</p>
                <p className="text-[11px] mt-1 mb-3">Log bedtime and wake time to track recovery.</p>
                <button
                  onClick={() => onOpenAdd('sleep')}
                  className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
                >
                  Log sleep
                </button>
              </div>
            ) : (
              sortedSleep.map((s) => {
                const durationMins = getSleepDuration(s);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                        {fmt(durationMins)}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {s.date} · {s.bed}–{s.wake} · quality {s.q}/5
                        {s.notes && ` · ${s.notes}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onOpenEdit('sleep', s)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete('sleep', s.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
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

        {/* Recovery Chart Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <ChartPanel state={state} fixedMetric="Recovery" />
          <p className="text-[11px] text-zinc-400 leading-relaxed px-1">
            Observations only, not medical advice. Consistent bed and wake times are commonly associated with more regular rest and cellular recovery.
          </p>
        </div>
      </div>
    </div>
  );
};
