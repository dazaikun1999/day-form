import React from 'react';
import { Plus, Edit2, Trash2, RotateCcw, Droplets } from 'lucide-react';
import { AppState, CollectionKey } from '../types';
import { today, sum } from '../utils';

interface NutritionViewProps {
  state: AppState;
  onQuickAddWater: (ml: number) => void;
  onUndoLastWater: () => void;
  onOpenAdd: (collection: CollectionKey) => void;
  onOpenEdit: (collection: CollectionKey, item: any) => void;
  onDelete: (collection: CollectionKey, id: string) => void;
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  state,
  onQuickAddWater,
  onUndoLastWater,
  onOpenAdd,
  onOpenEdit,
  onDelete
}) => {
  const td = today();

  const waterToday = sum(state.wlogs.filter(w => w.date === td), 'ml');
  const mealsToday = state.meals.filter(m => m.date === td);
  const mealsWithCalories = mealsToday.filter(m => m.kcal !== undefined && m.kcal !== null && m.kcal !== 0);
  const caloriesToday = sum(mealsWithCalories, 'kcal');

  const sortedWlogs = [...state.wlogs].sort((a, b) => 
    (b.date + b.created).localeCompare(a.date + a.created)
  );
  const sortedMeals = [...state.meals].sort((a, b) => 
    (b.date + b.created).localeCompare(a.date + a.created)
  );

  return (
    <div className="space-y-6 text-left">
      {/* Hydration Banner Card */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
        <div className="flex items-center justify-between pb-3 mb-2 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Hydration
              </h2>
              <span className="text-xs text-zinc-400">Daily water intake</span>
            </div>
          </div>
          <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {waterToday} / {state.waterT} ml today
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden my-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              waterToday >= state.waterT ? 'bg-emerald-600' : 'bg-blue-600 dark:bg-blue-500'
            }`}
            style={{ width: `${Math.min(100, (waterToday / (state.waterT || 2000)) * 100)}%` }}
          />
        </div>

        {/* Interactive Hydration Controls */}
        <div className="flex items-center gap-2 flex-wrap mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          {[150, 250, 500].map((ml) => (
            <button
              key={ml}
              onClick={() => onQuickAddWater(ml)}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs active:scale-95"
            >
              +{ml} ml
            </button>
          ))}
          <button
            onClick={() => onOpenAdd('wlogs')}
            className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            Custom
          </button>
          <button
            onClick={onUndoLastWater}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 text-xs font-medium hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Undo last
          </button>
        </div>
      </section>

      {/* 2-Column Split: Water Log History & Meals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Water Log History */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Water log
              </h2>
              <span className="text-[11px] text-zinc-400">Recent water entries</span>
            </div>
            <button
              onClick={() => onOpenAdd('wlogs')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {sortedWlogs.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 text-xs">
                Tap a quick-add button to start logging hydration.
              </div>
            ) : (
              sortedWlogs.slice(0, 8).map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                      {w.ml} ml
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {w.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onOpenEdit('wlogs', w)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete('wlogs', w.id)}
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

        {/* Meals Section */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)]">
          <div className="flex items-center justify-between pb-3 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Meals
              </h2>
              <span className="text-[11px] text-zinc-400">
                Today: {mealsToday.length} meal{mealsToday.length === 1 ? '' : 's'}
                {mealsWithCalories.length > 0 ? ` · ${caloriesToday} kcal` : ' · no calories recorded'}
              </span>
            </div>
            <button
              onClick={() => onOpenAdd('meals')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {sortedMeals.length === 0 ? (
              <div className="py-8 text-center text-zinc-400 text-xs">
                Record a meal. Calories are optional.
              </div>
            ) : (
              sortedMeals.slice(0, 8).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-800 group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {m.name}
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-medium">
                        {m.cat}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {m.date}{m.kcal ? ` · ${m.kcal} kcal` : ''}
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
    </div>
  );
};
