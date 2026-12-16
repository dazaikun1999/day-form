import React, { useState } from 'react';
import { Download, Trash2, Lock, ShieldCheck, Check, Sun, Moon, Laptop, Cloud, CloudCheck, LogIn, LogOut } from 'lucide-react';
import { AppState } from '../types';

interface SettingsViewProps {
  state: AppState;
  onUpdateSetting: (key: keyof AppState, value: any) => void;
  onResetAllData: () => void;
  onLock: () => void;
  user?: any | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
  syncStatus?: 'synced' | 'syncing' | 'offline' | 'local';
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdateSetting,
  onResetAllData,
  onLock,
  user,
  onSignIn,
  onSignOut,
  syncStatus = 'local'
}) => {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [exportedJson, setExportedJson] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleExport = () => {
    const jsonStr = JSON.stringify(state, null, 2);
    setExportedJson(jsonStr);

    try {
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dayform-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.warn('Direct file download fallback', err);
    }
  };

  const handleDeleteClick = () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      setTimeout(() => setDeleteConfirm(false), 3500);
      return;
    }
    onResetAllData();
    setDeleteConfirm(false);
  };

  const handleCopyExport = () => {
    if (exportedJson) {
      navigator.clipboard.writeText(exportedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left items-start">
      {/* Profile & Targets Section */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)] space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Profile & targets
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Configure your personal preferences and daily targets.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Display name
          </label>
          <input
            type="text"
            value={state.name || ''}
            onChange={(e) => onUpdateSetting('name', e.target.value)}
            placeholder="Your name"
            className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Daily water target (ml)
            </label>
            <input
              type="number"
              min="100"
              step="50"
              value={state.waterT || 2000}
              onChange={(e) => onUpdateSetting('waterT', Number(e.target.value) || 2000)}
              className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Sleep target (hours)
            </label>
            <input
              type="number"
              min="4"
              max="14"
              step="0.5"
              value={state.sleepT || 8}
              onChange={(e) => onUpdateSetting('sleepT', Number(e.target.value) || 8)}
              className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Daily steps target
            </label>
            <input
              type="number"
              min="1000"
              step="500"
              value={state.stepsT || 8000}
              onChange={(e) => onUpdateSetting('stepsT', Number(e.target.value) || 8000)}
              className="w-full bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Appearance
            </label>
            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl border border-zinc-200/60 dark:border-zinc-700/60">
              <button
                type="button"
                onClick={() => onUpdateSetting('theme', 'light')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  state.theme === 'light'
                    ? 'bg-white text-zinc-950 shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSetting('theme', 'dark')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  state.theme === 'dark'
                    ? 'bg-zinc-900 text-white shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-blue-400" />
                <span>Dark</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSetting('theme', 'system')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  state.theme === 'system'
                    ? 'bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <Laptop className="w-3.5 h-3.5 text-zinc-500" />
                <span>Auto</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Firebase Cloud Sync Section */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-emerald-500" />
              Firebase Cloud Sync
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Real-time Firestore synchronization for continuous data backup and cross-device progress tracking.
            </p>
          </div>
          {user && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync
            </span>
          )}
        </div>

        {user ? (
          <div className="space-y-3 pt-1">
            <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200/80 dark:border-zinc-700/60 flex items-center gap-3">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-9 h-9 rounded-full object-cover flex-none" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-xs flex-none">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {user.displayName || 'Signed In User'}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user.email}
                </div>
              </div>
              <button
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-medium transition-colors cursor-pointer flex-none"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>

            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
              <CloudCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>All changes you make are automatically synchronized to Cloud Firestore.</span>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200/80 dark:border-zinc-700/60 text-xs text-zinc-600 dark:text-zinc-300 space-y-2">
              <p>
                Sign in with your Google Account to automatically store your habits, daily focus, workouts, sleep, nutrition, and journal entries in Firebase.
              </p>
              <button
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                Sign in with Google to enable Firebase Sync
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Privacy & Data Section */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_5px_20px_rgba(15,15,25,0.035)] space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Privacy & data
          </h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            Your records are stored securely with user-isolated security rules on Cloud Firestore and cached locally in this browser.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export data (JSON)
          </button>

          <button
            onClick={handleDeleteClick}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              deleteConfirm
                ? 'bg-red-600 text-white shadow-md'
                : 'border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {deleteConfirm ? 'Sure? Click to erase all' : 'Delete all data'}
          </button>

          <button
            onClick={onLock}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock dashboard
          </button>
        </div>

        {exportedJson && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>Export preview:</span>
              <button
                onClick={handleCopyExport}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:underline cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : null}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <textarea
              readOnly
              rows={6}
              value={exportedJson}
              className="w-full font-mono text-[10px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 text-zinc-600 dark:text-zinc-300 focus:outline-none"
            />
          </div>
        )}

        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-400 leading-relaxed">
          Reminders: in-app notifications only. Browser push reminders are not enabled. Session lock is a client-side convenience, not secure access control.
        </div>
      </section>
    </div>
  );
};
