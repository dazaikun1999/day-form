import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2, Target } from 'lucide-react';
import { AppState, Task, Goal, CollectionKey } from '../types';
import { today } from '../utils';

interface TasksViewProps {
  state: AppState;
  onToggleTask: (taskId: string) => void;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  state,
  onToggleTask,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const [taskView, setTaskView] = useState<'Today' | 'Upcoming' | 'Completed' | 'All'>('Today');
  const td = today();

  // Filter tasks
  const filteredTasks = state.tasks.filter((t) => {
    if (taskView === 'Today') return !t.done && t.due && t.due <= td;
    if (taskView === 'Upcoming') return !t.done && t.due && t.due > td;
    if (taskView === 'Completed') return t.done;
    return true;
  }).sort((a, b) => {
    // Sort by due date, then priority
    const priMap: Record<string, number> = { High: 1, Medium: 2, Low: 3 };
    const dateComp = (a.due || '9999').localeCompare(b.due || '9999');
    if (dateComp !== 0) return dateComp;
    return (priMap[a.pri] || 2) - (priMap[b.pri] || 2);
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left items-start">
      {/* Left: Tasks Section */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <div className="flex items-center justify-between pb-3 mb-2 flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Tasks
          </h2>
          <button
            onClick={() => onOpenAdd('tasks')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add task
          </button>
        </div>

        {/* View Tabs Filter */}
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-0.5 rounded-xl mb-3.5 w-fit" role="group" aria-label="Task view">
          {(['Today', 'Upcoming', 'Completed', 'All'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setTaskView(view)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                taskView === view
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {view}
            </button>
          ))}
        </div>

        {/* Task Rows */}
        <div className="flex flex-col gap-2">
          {filteredTasks.length === 0 ? (
            <div className="py-10 text-center text-zinc-400 text-xs">
              {state.tasks.length === 0 ? (
                <>
                  <p className="font-semibold text-zinc-700 dark:text-zinc-300">No tasks created yet.</p>
                  <p className="text-[11px] mt-1 mb-3">Add something you want to get done.</p>
                  <button
                    onClick={() => onOpenAdd('tasks')}
                    className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
                  >
                    Add task
                  </button>
                </>
              ) : (
                <p>No tasks in this view.</p>
              )}
            </div>
          ) : (
            filteredTasks.map((t) => (
              <div
                key={t.id}
                className={`flex items-center gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group transition-all ${
                  t.done ? 'opacity-60' : ''
                }`}
              >
                <button
                  onClick={() => onToggleTask(t.id)}
                  aria-label={t.done ? `Reopen ${t.title}` : `Complete ${t.title}`}
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer flex-none ${
                    t.done
                      ? 'bg-zinc-950 border-zinc-950 text-white dark:bg-white dark:border-white dark:text-zinc-950 shadow-xs'
                      : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 hover:border-zinc-500'
                  }`}
                >
                  {t.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[13px] font-semibold truncate ${
                      t.done ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'
                    }`}>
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
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete('tasks', t.id)}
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

      {/* Right: Goals Section */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <div className="flex items-center justify-between pb-3 mb-2 flex-wrap gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Goals
            </h2>
            <span className="text-[11px] text-zinc-400">Long-term targets and milestones</span>
          </div>
          <button
            onClick={() => onOpenAdd('goals')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add goal
          </button>
        </div>

        <div className="flex flex-col gap-2 mt-1">
          {state.goals.length === 0 ? (
            <div className="py-10 text-center text-zinc-400 text-xs">
              <p className="font-semibold text-zinc-700 dark:text-zinc-300">No goals set yet.</p>
              <p className="text-[11px] mt-1 mb-3">Set a goal with a target and update your progress.</p>
              <button
                onClick={() => onOpenAdd('goals')}
                className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold"
              >
                Add goal
              </button>
            </div>
          ) : (
            state.goals.map((g) => {
              const progressPct = g.target > 0 
                ? Math.min(100, Math.round(((g.prog || 0) / g.target) * 100))
                : 0;

              return (
                <div
                  key={g.id}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                        {g.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-medium">
                        {g.cat}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onOpenEdit('goals', g)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete('goals', g.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                    Progress: {g.prog || 0} / {g.target} ({progressPct}%)
                    {g.due && ` · by ${g.due}`}
                  </div>

                  <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        progressPct >= 100 ? 'bg-emerald-600' : 'bg-zinc-900 dark:bg-white'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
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
