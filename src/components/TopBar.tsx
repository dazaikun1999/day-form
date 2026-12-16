import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, Sun, Moon, Lock, Settings, ShieldCheck, CheckCheck, Cloud, CloudCheck, LogIn, LogOut } from 'lucide-react';
import { NavigationPage, AppState } from '../types';
import { today } from '../utils';

interface TopBarProps {
  onOpenMobileMenu?: () => void;
  currentPage: NavigationPage;
  pageTitle: string;
  state: AppState;
  onOpenSearch: () => void;
  onNavigate: (page: NavigationPage) => void;
  onToggleTheme: () => void;
  isDark: boolean;
  onLock: () => void;
  onMarkAllRead: () => void;
  onMarkNotificationRead: (id: string, page: NavigationPage) => void;
  user?: any | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
  syncStatus?: 'synced' | 'syncing' | 'offline' | 'local';
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileMenu,
  currentPage,
  pageTitle,
  state,
  onOpenSearch,
  onNavigate,
  onToggleTheme,
  isDark,
  onLock,
  onMarkAllRead,
  onMarkNotificationRead,
  user,
  onSignIn,
  onSignOut,
  syncStatus = 'local'
}) => {
  const [showBellMenu, setShowBellMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const td = today();
  const notifications: { id: string; text: string; page: NavigationPage; read: boolean }[] = [];

  state.tasks
    .filter(t => !t.done && t.due && t.due <= td)
    .forEach(t => {
      const nid = `task-${t.id}-${td}`;
      const isOverdue = !!(t.due && t.due < td);
      notifications.push({
        id: nid,
        text: (isOverdue ? 'Overdue: ' : 'Due today: ') + t.title,
        page: 'tasks',
        read: !!state.read[nid]
      });
    });

  const pendingHabits = state.habits.filter(h => !state.done[`${h.id}|${td}`]);
  if (pendingHabits.length > 0) {
    const nid = `habit-${td}-${pendingHabits.length}`;
    notifications.push({
      id: nid,
      text: `${pendingHabits.length} habit${pendingHabits.length > 1 ? 's' : ''} still open for today`,
      page: 'habits',
      read: !!state.read[nid]
    });
  }

  if (state.habits.length + state.tasks.length === 0) {
    const nid = 'welcome-note';
    notifications.push({
      id: nid,
      text: 'Welcome to DAYFORM! Add your first habit or task to get started.',
      page: 'habits',
      read: !!state.read[nid]
    });
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setShowBellMenu(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userInitial = (state.name?.trim()?.[0] || 'D').toUpperCase();

  return (
    <header className="relative flex items-center gap-2.5 mb-6">
      {/* Mobile Hamburger Menu Button */}
      {onOpenMobileMenu && (
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200/80 dark:border-zinc-800 cursor-pointer transition-all active:scale-95 flex-none"
        >
          <Menu className="w-4 h-4" />
        </button>
      )}

      <h1 
        key={currentPage}
        className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex-1 page-soothing-fade"
      >
        {pageTitle}
      </h1>

      <button
        onClick={onOpenSearch}
        aria-label="Search habits, tasks, goals, logs"
        className="flex items-center gap-2.5 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-800 dark:hover:text-zinc-200 text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-pointer transition-all"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Search ·</span>
        <kbd className="hidden sm:inline text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded font-mono">
          Ctrl K
        </kbd>
      </button>

      {/* Cloud Sync Status Indicator */}
      {user ? (
        <div 
          title={`Firebase synced to ${user.email || user.displayName || 'Cloud'}`}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium"
        >
          <CloudCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden md:inline">
            {syncStatus === 'syncing' ? 'Syncing...' : 'Firebase Synced'}
          </span>
        </div>
      ) : (
        onSignIn && (
          <button
            onClick={onSignIn}
            aria-label="Sign in with Google to sync"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-semibold shadow-xs hover:bg-zinc-50 dark:hover:bg-zinc-800/80 cursor-pointer transition-all"
          >
            <Cloud className="w-3.5 h-3.5 text-amber-500" />
            <span>Sign in to sync</span>
          </button>
        )
      )}

      <div className="relative" ref={bellRef}>
        <button
          onClick={() => {
            setShowBellMenu(!showBellMenu);
            setShowUserMenu(false);
          }}
          aria-label={`Notifications (${unreadCount} unread)`}
          className="relative w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full text-[9px] font-bold px-1.5 h-4 min-w-[16px] flex items-center justify-center ring-2 ring-white dark:ring-zinc-950">
              {unreadCount}
            </span>
          )}
        </button>

        {showBellMenu && (
          <div className="absolute right-0 top-10 w-80 max-w-[92vw] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-3 z-50 animate-up text-left">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={() => onMarkAllRead()}
                  className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3 h-3" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1 max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-6 text-center text-xs text-zinc-400">
                  You're all caught up.
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onMarkNotificationRead(item.id, item.page);
                      setShowBellMenu(false);
                    }}
                    className="flex flex-col text-left p-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                        item.read 
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400' 
                          : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                      }`}>
                        {item.read ? 'Read' : 'New'}
                      </span>
                      <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white line-clamp-2">
                        {item.text}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <div className="relative" ref={userRef}>
        <button
          onClick={() => {
            setShowUserMenu(!showUserMenu);
            setShowBellMenu(false);
          }}
          aria-label="Profile menu"
          className="w-8 h-8 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center font-bold text-xs shadow-sm hover:opacity-90 cursor-pointer transition-transform active:scale-95 overflow-hidden"
        >
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-full h-full object-cover" />
          ) : (
            userInitial
          )}
        </button>

        {showUserMenu && (
          <div className="absolute right-0 top-10 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 animate-up text-left">
            <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 mb-1">
              <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {user?.displayName || state.name || 'Personal Space'}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
                {user ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                    <span className="truncate">{user.email || 'Cloud Synced'}</span>
                  </>
                ) : (
                  <span>Local-first Daily OS</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-0.5">
              {user ? (
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onSignOut && onSignOut();
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out of Firebase
                </button>
              ) : (
                onSignIn && (
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onSignIn();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors text-left cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-emerald-500" />
                    Sign in with Google
                  </button>
                )
              )}

              <button
                onClick={() => {
                  onNavigate('settings');
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-left cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-zinc-500" />
                Profile & targets
              </button>

              <button
                onClick={() => {
                  onNavigate('settings');
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-left cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" />
                Privacy & storage
              </button>

              <button
                onClick={() => {
                  onToggleTheme();
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-left cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-zinc-500" />}
                <span>Switch to {isDark ? 'light' : 'dark'} mode</span>
              </button>

              <button
                onClick={() => {
                  setShowUserMenu(false);
                  onLock();
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors text-left cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-zinc-500" />
                Lock dashboard
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleTheme();
        }}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 cursor-pointer transition-all active:scale-95"
      >
        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
      </button>
    </header>
  );
};
