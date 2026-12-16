import React, { useState } from 'react';
import { AppState } from '../types';
import { today, addD, sum, getSleepDuration } from '../utils';

interface ChartPanelProps {
  state: AppState;
  fixedMetric?: 'Health' | 'Habits' | 'Productivity' | 'Recovery';
}

type MetricType = 'Health' | 'Habits' | 'Productivity' | 'Recovery';

export const ChartPanel: React.FC<ChartPanelProps> = ({ state, fixedMetric }) => {
  const [metric, setMetric] = useState<MetricType>(fixedMetric || 'Health');
  const [days, setDays] = useState<7 | 30 | 90>(7);
  const [hoveredPoint, setHoveredPoint] = useState<{ d: string; v: number; x: number; y: number } | null>(null);

  const activeMetric = fixedMetric || metric;

  const UNIT: Record<MetricType, string> = {
    Health: 'steps',
    Habits: 'habits done',
    Productivity: 'tasks done',
    Recovery: 'h sleep'
  };

  // Generate series data
  const series: { d: string; v: number }[] = [];
  const td = today();

  for (let i = days - 1; i >= 0; i--) {
    const d = addD(td, -i);
    let v = 0;
    if (activeMetric === 'Health') {
      v = sum(state.activity.filter(a => a.date === d), 'steps');
    } else if (activeMetric === 'Habits') {
      v = state.habits.filter(h => state.done[`${h.id}|${d}`]).length;
    } else if (activeMetric === 'Productivity') {
      v = state.tasks.filter(t => t.done && t.doneAt === d).length;
    } else {
      const daySleeps = state.sleep.filter(s => s.date === d);
      const totalSleepMins = daySleeps.reduce((acc, s) => acc + getSleepDuration(s), 0);
      v = Number((totalSleepMins / 60).toFixed(1));
    }
    series.push({ d, v });
  }

  const hasData = series.some(p => p.v > 0);
  const total = Number(series.reduce((a, b) => a + b.v, 0).toFixed(1));
  const daysWithRecords = series.filter(p => p.v > 0).length;
  const avg = daysWithRecords ? Number((total / daysWithRecords).toFixed(1)) : 0;

  // SVG Chart Geometry
  const W = 460;
  const H = 180;
  const L = 38;
  const R = 14;
  const Tp = 14;
  const B = 24;

  const maxVal = Math.max(1, ...series.map(p => p.v));
  const getX = (i: number) => L + (i * (W - L - R)) / Math.max(1, series.length - 1);
  const getY = (v: number) => Tp + (H - Tp - B) * (1 - v / maxVal);

  const points = series.map((p, i) => ({
    x: getX(i),
    y: getY(p.v),
    d: p.d,
    v: p.v
  }));

  // Bezier curve path string
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    pathD += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  // Area under path
  const areaD = `${pathD} L ${points[points.length - 1].x} ${H - B} L ${points[0].x} ${H - B} Z`;

  const hints: Record<MetricType, string> = {
    Health: 'Log a walk or workout with steps',
    Habits: 'Create a habit and mark it complete',
    Productivity: 'Complete a pending task',
    Recovery: 'Log a night of sleep'
  };

  return (
    <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_5px_20px_rgba(15,15,25,0.035)] text-left">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Your Statistics
        </h2>

        {/* Period Selector */}
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-0.5 rounded-xl" role="group" aria-label="Period">
          {([7, 30, 90] as const).map((n) => (
            <button
              key={n}
              onClick={() => setDays(n)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
                days === n
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {n}d
            </button>
          ))}
        </div>
      </div>

      {/* Metric Selector (if not fixed) */}
      {!fixedMetric && (
        <div className="flex items-center gap-1.5 flex-wrap mb-3.5">
          {(['Health', 'Habits', 'Productivity', 'Recovery'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`px-3 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeMetric === m
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-xs'
                  : 'bg-zinc-100/70 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {/* Line Chart Render */}
      <div className="relative mt-2 mb-2 w-full select-none">
        {hasData ? (
          <div className="relative">
            <svg 
              viewBox={`0 0 ${W} ${H}`} 
              className="w-full h-auto overflow-visible"
              role="img" 
              aria-label={`Line chart of ${UNIT[activeMetric]} per day`}
            >
              <defs>
                <linearGradient id={`grad-${activeMetric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.5, 1].map((f) => {
                const yVal = getY(maxVal * f);
                return (
                  <g key={f}>
                    <line
                      x1={L}
                      x2={W - R}
                      y1={yVal}
                      y2={yVal}
                      stroke="currentColor"
                      className="text-zinc-200 dark:text-zinc-800/80"
                      strokeWidth="1"
                      strokeDasharray={f === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={L - 6}
                      y={yVal + 3}
                      textAnchor="end"
                      className="text-[9px] fill-zinc-400 dark:fill-zinc-500 font-mono"
                    >
                      {Number((maxVal * f).toFixed(1))}
                    </text>
                  </g>
                );
              })}

              {/* Date ticks on X axis */}
              {[0, Math.floor((series.length - 1) / 2), series.length - 1].map((idx) => {
                const pt = points[idx];
                if (!pt) return null;
                return (
                  <text
                    key={idx}
                    x={pt.x}
                    y={H - 6}
                    textAnchor={idx === 0 ? 'start' : idx === series.length - 1 ? 'end' : 'middle'}
                    className="text-[9px] fill-zinc-400 dark:fill-zinc-500"
                  >
                    {series[idx].d.slice(5)}
                  </text>
                );
              })}

              {/* Area gradient under curve */}
              <path
                d={areaD}
                className="text-zinc-900 dark:text-zinc-100"
                fill={`url(#grad-${activeMetric})`}
              />

              {/* Bezier Path */}
              <path
                d={pathD}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-zinc-900 dark:text-zinc-100 chart-path"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Point circles with interaction */}
              {points.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={days > 30 ? 2.5 : 3.5}
                  className="fill-zinc-950 dark:fill-white cursor-pointer hover:scale-150 transition-transform"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
              ))}
            </svg>

            {/* Hover Tooltip */}
            {hoveredPoint && (
              <div 
                className="absolute z-10 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 px-2.5 py-1 rounded-lg text-[11px] font-semibold shadow-lg whitespace-nowrap"
                style={{
                  left: `${(hoveredPoint.x / W) * 100}%`,
                  top: `${(hoveredPoint.y / H) * 100}%`
                }}
              >
                {hoveredPoint.d}: {hoveredPoint.v} {UNIT[activeMetric]}
              </div>
            )}
          </div>
        ) : (
          <div className="py-10 text-center text-zinc-400 text-xs">
            <p className="font-semibold text-zinc-800 dark:text-zinc-200 mb-1">No history yet</p>
            <p className="text-[11px]">{hints[activeMetric]} to begin seeing trends.</p>
          </div>
        )}
      </div>

      {/* 3 Metric Summary stats */}
      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-left">
        <div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {total}
          </div>
          <span className="text-[11px] text-zinc-400">total {UNIT[activeMetric]}</span>
        </div>
        <div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {daysWithRecords}
          </div>
          <span className="text-[11px] text-zinc-400">days active</span>
        </div>
        <div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {avg}
          </div>
          <span className="text-[11px] text-zinc-400">avg / active day</span>
        </div>
      </div>
    </section>
  );
};
