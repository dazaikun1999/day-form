import React from 'react';
import { AppState } from '../types';
import { ChartPanel } from '../components/ChartPanel';

interface AnalyticsViewProps {
  state: AppState;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ state }) => {
  const habitCheckins = Object.keys(state.done).length;
  const tasksCompleted = state.tasks.filter(t => t.done).length;
  const activitySessions = state.activity.length;
  const sleepNights = state.sleep.length;
  const waterLogs = state.wlogs.length;
  const journalEntries = state.journal.length;
  const mealsLogged = state.meals.length;

  return (
    <div className="space-y-6 text-left">
      {/* Interactive Main Line Chart */}
      <ChartPanel state={state} />

      {/* Summary Matrix Cards */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
          System summary
        </h2>
        <p className="text-xs text-zinc-400 mb-5">
          High-level overview of everything captured in your personal space.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Habit check-ins</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {habitCheckins}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Tasks completed</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {tasksCompleted}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Activity sessions</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {activitySessions}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Sleep nights</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {sleepNights}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Water logs</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {waterLogs}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Journal entries</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {journalEntries}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Meals logged</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {mealsLogged}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800">
            <span className="text-[11px] text-zinc-400 font-medium">Active goals</span>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              {state.goals.length}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
