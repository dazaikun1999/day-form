import React from 'react';
import { Plus, Check, Edit2, Trash2, ChevronRight } from 'lucide-react';
import { AppState, Habit, Task, NavigationPage, CollectionKey } from '../types';
import { today, sum, getSleepDuration, fmt, calculateStreak, isHabitDoneToday, addD } from '../utils';
import { ChartPanel } from '../components/ChartPanel';

interface OverviewViewProps {
  state: AppState;
  onNavigate: (page: NavigationPage) => void;
  onToggleHabit: (habitId: string) => void;
  onToggleTask: (taskId: string) => void;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  onNavigate,
  onToggleHabit,
  onToggleTask,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();
  const userName = state.name?.trim() || 'there';

  // Greeting based on time
  const hour = new Date().getHours();
  const greeting = hour < 12 
    ? 'Good morning. A fresh page for today.' 
    : hour < 18 
      ? 'Good afternoon. Keep the rhythm going.' 
      : 'Good evening. Time to wind down gently.';

  // Metrics calculations
  const habitsDoneCount = state.habits.filter(h => isHabitDoneToday(h, state.done)).length;
  const totalHabits = state.habits.length;

  const stepsToday = sum(state.activity.filter(a => a.date === td), 'steps');

  // Last sleep session
  const sortedSleep = [...state.sleep].sort((a, b) => (b.date + b.created).localeCompare(a.date + a.created));
  const lastSleep = sortedSleep[0];
  const lastSleepDur = lastSleep ? getSleepDuration(lastSleep) : 0;

  // Tasks due today
  const tasksDueToday = state.tasks.filter(t => t.due === td);
  const tasksDoneToday = tasksDueToday.filter(t => t.done).length;

  // Wellness CTA determination
  let wellnessCtaText = 'Set a new habit';
  let wellnessAction = () => onOpenAdd('habits');
  let wellnessSubtext = 'Build routines that help you show up for yourself, one day at a time.';

  if (state.habits.length > 0) {
    const openTasksToday = state.tasks.filter(t => !t.done && t.due === td).length;
    if (openTasksToday > 0) {
      wellnessCtaText = "Review today's priorities";
      wellnessAction = () => onNavigate('tasks');
      wellnessSubtext = `You have ${openTasksToday} priority item${openTasksToday > 1 ? 's' : ''} scheduled for today.`;
    } else {
      wellnessCtaText = 'Reflect on your week';
      wellnessAction = () => onOpenAdd('journal');
      wellnessSubtext = 'Take a mindful pause to capture how your routines felt today.';
    }
  }

  // Pending tasks list
  const pendingTasks = state.tasks
    .filter(t => !t.done)
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Main Column (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        {/* Welcome Greeting Banner */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)] flex items-center justify-between gap-4">
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Hello, {userName}!
            </h1>
            <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
              A little progress every day adds up.
            </p>
            <div className="text-[11px] text-zinc-400 mt-3 font-medium">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · {greeting}
            </div>
          </div>

          {/* Minimal line art illustration */}
          <div className="flex-none hidden sm:block opacity-90 dark:opacity-80">
            <svg 
              width="80" 
              height="80" 
              viewBox="0 0 90 90" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1.6" 
              strokeLinecap="round" 
              className="text-zinc-800 dark:text-zinc-200"
              role="img" 
              aria-label="Person stretching illustration"
            >
              <circle cx="45" cy="20" r="8" />
              <path d="M45 28v26M45 36 26 22M45 36l19-14M45 54 33 78M45 54l12 24" />
            </svg>
          </div>
        </section>

        {/* 4 Metric Quick-Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Habits */}
          <button
            onClick={() => onNavigate('habits')}
            className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-3.5 text-left hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer shadow-xs group"
          >
            <div className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300">Daily Habits</div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight my-0.5">
              {habitsDoneCount} / {totalHabits}
            </div>
            <div className="text-[10px] text-zinc-400">Habits completed</div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  habitsDoneCount === totalHabits && totalHabits > 0 ? 'bg-emerald-600' : 'bg-zinc-900 dark:bg-white'
                }`}
                style={{ width: `${totalHabits ? Math.min(100, (habitsDoneCount / totalHabits) * 100) : 0}%` }}
              />
            </div>
          </button>

          {/* Activity */}
          <button
            onClick={() => onNavigate('activity')}
            className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-3.5 text-left hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer shadow-xs group"
          >
            <div className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300">Activity</div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight my-0.5 truncate">
              {stepsToday.toLocaleString()}
            </div>
            <div className="text-[10px] text-zinc-400">Steps today</div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (stepsToday / (state.stepsT || 8000)) * 100)}%` }}
              />
            </div>
          </button>

          {/* Sleep */}
          <button
            onClick={() => onNavigate('sleep')}
            className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-3.5 text-left hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer shadow-xs group"
          >
            <div className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300">Sleep</div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight my-0.5">
              {lastSleep ? fmt(lastSleepDur) : '—'}
            </div>
            <div className="text-[10px] text-zinc-400">{lastSleep ? 'Last logged' : 'No logs yet'}</div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
                style={{ width: `${lastSleep ? Math.min(100, (lastSleepDur / (state.sleepT * 60)) * 100) : 0}%` }}
              />
            </div>
          </button>

          {/* Daily Focus */}
          <button
            onClick={() => onNavigate('tasks')}
            className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-3.5 text-left hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer shadow-xs group"
          >
            <div className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300">Daily Focus</div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight my-0.5">
              {tasksDoneToday} / {tasksDueToday.length}
            </div>
            <div className="text-[10px] text-zinc-400">Tasks done today</div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  tasksDoneToday === tasksDueToday.length && tasksDueToday.length > 0 ? 'bg-emerald-600' : 'bg-zinc-900 dark:bg-white'
                }`}
                style={{ width: `${tasksDueToday.length ? Math.min(100, (tasksDoneToday / tasksDueToday.length) * 100) : 0}%` }}
              />
            </div>
          </button>
        </div>

        {/* Today's Habits Section */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)] text-left">
          <div className="flex items-center justify-between pb-3 mb-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Today's habits
            </h2>
            <button
              onClick={() => onOpenAdd('habits')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer transition-opacity"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {state.habits.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 text-xs">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">Your story starts here.</p>
                <p className="text-[11px] mt-0.5 mb-3">Create a habit to start building a streak.</p>
                <button
                  onClick={() => onOpenAdd('habits')}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
                >
                  Add habit
                </button>
              </div>
            ) : (
              state.habits.slice(0, 5).map((h) => {
                const done = isHabitDoneToday(h, state.done);
                const currentStreak = calculateStreak(h, state.done);
                return (
                  <div
                    key={h.id}
                    className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 transition-all group"
                  >
                    <button
                      onClick={() => onToggleHabit(h.id)}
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
                        <span className={`text-[13px] font-semibold truncate ${done ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                          {h.name}
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                          {h.cat}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-2">
                        {h.time && <span>{h.time} · </span>}
                        <span>{currentStreak}-day streak</span>
                      </div>

                      {/* 7-day dot matrix */}
                      <div className="flex items-center gap-1 mt-1.5" aria-label="Last 7 days history">
                        {[6, 5, 4, 3, 2, 1, 0].map((offset) => {
                          const dateKey = `${h.id}|${addD(td, -offset)}`;
                          const isRecorded = !!state.done[dateKey];
                          return (
                            <span
                              key={offset}
                              title={addD(td, -offset)}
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

        {/* Tasks Section */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)] text-left">
          <div className="flex items-center justify-between pb-3 mb-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Tasks
            </h2>
            <button
              onClick={() => onOpenAdd('tasks')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer transition-opacity"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {pendingTasks.length === 0 ? (
              <div className="py-6 text-center text-zinc-400 text-xs">
                Nothing active. Add a task to focus your day.
              </div>
            ) : (
              pendingTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 transition-all group"
                >
                  <button
                    onClick={() => onToggleTask(t.id)}
                    className="w-6 h-6 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 hover:border-zinc-500 flex items-center justify-center transition-all cursor-pointer flex-none"
                  >
                    {t.done && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {t.title}
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        t.pri === 'High' 
                          ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400' 
                          : t.pri === 'Medium'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}>
                        {t.pri}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                      {t.due ? `Due ${t.due}` : 'No due date'}
                      {t.notes && ` · ${t.notes}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('tasks', t)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                      title="Edit task"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('tasks', t.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Delete task"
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

      {/* Right Column (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        {/* Interactive Statistics Chart */}
        <ChartPanel state={state} />

        {/* Small Steps Wellness Card */}
        <section className="bg-zinc-100/90 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4 text-left">
          <div className="flex-1">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Small steps. Better days.
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 my-2 leading-relaxed">
              {wellnessSubtext}
            </p>
            <button
              onClick={wellnessAction}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
            >
              <span>{wellnessCtaText}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Open Book SVG Illustration */}
          <div className="flex-none opacity-80">
            <svg 
              width="76" 
              height="62" 
              viewBox="0 0 86 70" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1.6" 
              strokeLinecap="round" 
              className="text-zinc-800 dark:text-zinc-200"
              role="img" 
              aria-label="Open book illustration"
            >
              <path d="M43 62C30 54 14 56 6 60V22c8-4 24-6 37 2 13-8 29-6 37-2v38c-8-4-24-6-37 2zM43 24v38" />
              <path d="M43 18c-8-8 0-16 6-12 6-1 8 8 2 12" />
            </svg>
          </div>
        </section>
      </div>
    </div>
  );
};
