/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  AppState, 
  NavigationPage, 
  CollectionKey 
} from './types';
import { 
  loadStoredState, 
  saveState, 
  getDefaultState, 
  today, 
  uid 
} from './utils';
import { NAV_ITEMS } from './constants';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { 
  syncSaveItemToFirestore, 
  syncDeleteItemFromFirestore, 
  syncUserProfileToFirestore, 
  subscribeToUserData, 
  initialSyncLocalDataToFirestore 
} from './services/firestoreSync';
import { Gate } from './components/Gate';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SearchModal } from './components/SearchModal';
import { ModalForm } from './components/ModalForm';
import { OverviewView } from './views/OverviewView';
import { HealthView } from './views/HealthView';
import { HabitsView } from './views/HabitsView';
import { ActivityView } from './views/ActivityView';
import { SleepView } from './views/SleepView';
import { NutritionView } from './views/NutritionView';
import { JournalView } from './views/JournalView';
import { TasksView } from './views/TasksView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const [state, setState] = useState<AppState>(loadStoredState);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline' | 'local'>('local');

  const [locked, setLocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('dfu') !== '1';
    } catch {
      return false;
    }
  });

  const [currentPage, setCurrentPage] = useState<NavigationPage>(() => {
    const hash = window.location.hash.slice(1);
    if (NAV_ITEMS.some((n) => n.id === hash)) {
      return hash as NavigationPage;
    }
    return 'overview';
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [modalConfig, setModalConfig] = useState<{
    open: boolean;
    collection: CollectionKey | null;
    item: any | null;
  }>({
    open: false,
    collection: null,
    item: null
  });

  // Local storage persistence
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Keep a ref to latest state for initial sync
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setSyncStatus('syncing');
        try {
          // Perform initial migration of existing local items to Firestore if new account
          await initialSyncLocalDataToFirestore(stateRef.current, currentUser.uid);
          setSyncStatus('synced');
        } catch (e) {
          console.warn('Initial sync warning:', e);
        }

        // Subscribe to real-time changes from Firestore
        const unsubscribeFirestore = subscribeToUserData(
          currentUser.uid,
          (profileUpdate) => {
            setState((prev) => ({
              ...prev,
              ...profileUpdate
            }));
            setSyncStatus('synced');
          },
          (collectionKey, items) => {
            setState((prev) => ({
              ...prev,
              [collectionKey]: items
            }));
            setSyncStatus('synced');
          }
        );

        return () => {
          unsubscribeFirestore();
        };
      } else {
        setSyncStatus('local');
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Safe wrapper for View Transitions API to suppress unhandled cancellation exceptions
  const safeStartViewTransition = (callback: () => void) => {
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      try {
        const vt = (document as any).startViewTransition(callback);
        if (vt && typeof vt.ready?.catch === 'function') {
          vt.ready.catch(() => {});
        }
        if (vt && typeof vt.finished?.catch === 'function') {
          vt.finished.catch(() => {});
        }
      } catch {
        callback();
      }
    } else {
      callback();
    }
  };

  // Sync hash routing
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (NAV_ITEMS.some((n) => n.id === hash)) {
        setCurrentPage(hash as NavigationPage);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: NavigationPage) => {
    if (page === currentPage) return;
    window.location.hash = page;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Theme application
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => 
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark = state.theme === 'dark' || (state.theme === 'system' && systemIsDark);

  useEffect(() => {
    const doc = document.documentElement;
    const effectiveDark = state.theme === 'dark' || (state.theme === 'system' && systemIsDark);
    if (effectiveDark) {
      doc.setAttribute('data-theme', 'dark');
      doc.classList.add('dark');
    } else {
      doc.setAttribute('data-theme', 'light');
      doc.classList.remove('dark');
    }
  }, [state.theme, systemIsDark]);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !locked) {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locked]);

  // Unlock / Lock actions
  const handleUnlock = () => {
    setLocked(false);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem('dfu');
    } catch (e) {
      console.warn(e);
    }
    setLocked(true);
    showToast('Dashboard locked');
  };

  const handleToggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    safeStartViewTransition(() => {
      setState((prev) => ({ ...prev, theme: nextTheme }));
    });
    if (user) {
      syncUserProfileToFirestore({ theme: nextTheme }, user.uid);
    }
    showToast(`Switched to ${nextTheme} mode`);
  };

  // Google Authentication handlers
  const handleSignIn = async () => {
    try {
      showToast('Signing in with Google...');
      const authed = await signInWithGoogle();
      if (authed) {
        showToast(`Connected as ${authed.displayName || authed.email}`);
      }
    } catch (err: any) {
      console.error(err);
      showToast('Sign-in cancelled or failed');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      showToast('Signed out of Firebase');
    } catch (err: any) {
      console.error(err);
      showToast('Failed to sign out');
    }
  };

  // Habit toggle
  const handleToggleHabit = (habitId: string) => {
    const td = today();
    const key = `${habitId}|${td}`;
    const nextDone = { ...state.done };
    if (nextDone[key]) {
      delete nextDone[key];
      showToast('Habit uncompleted');
    } else {
      nextDone[key] = 1;
      showToast('Habit completed for today');
    }
    setState((prev) => ({ ...prev, done: nextDone }));
    if (user) {
      syncUserProfileToFirestore({ done: nextDone }, user.uid);
    }
  };

  // Task toggle
  const handleToggleTask = (taskId: string) => {
    const td = today();
    let updatedTask: any = null;
    setState((prev) => {
      const nextTasks = prev.tasks.map((t) => {
        if (t.id === taskId) {
          const nextDone = !t.done;
          updatedTask = {
            ...t,
            done: nextDone,
            doneAt: nextDone ? td : undefined
          };
          showToast(nextDone ? 'Task completed' : 'Task reopened');
          return updatedTask;
        }
        return t;
      });
      return { ...prev, tasks: nextTasks };
    });

    if (user && updatedTask) {
      syncSaveItemToFirestore('tasks', updatedTask, user.uid);
    }
  };

  // Quick hydration
  const handleQuickAddWater = (ml: number) => {
    const newEntry = {
      id: uid(),
      ml,
      date: today(),
      created: Date.now()
    };
    setState((prev) => ({
      ...prev,
      wlogs: [newEntry, ...prev.wlogs]
    }));
    if (user) {
      syncSaveItemToFirestore('wlogs', newEntry, user.uid);
    }
    showToast(`Added ${ml} ml`);
  };

  const handleUndoLastWater = () => {
    if (state.wlogs.length === 0) {
      showToast('Nothing to undo');
      return;
    }
    const sorted = [...state.wlogs].sort((a, b) => 
      (b.date + b.created).localeCompare(a.date + a.created)
    );
    const target = sorted[0];
    setState((prev) => ({
      ...prev,
      wlogs: prev.wlogs.filter((w) => w.id !== target.id)
    }));
    if (user) {
      syncDeleteItemFromFirestore('wlogs', target.id, user.uid);
    }
    showToast(`Removed ${target.ml} ml entry`);
  };

  // Universal Save
  const handleSaveItem = (collection: CollectionKey, data: any, id?: string) => {
    let savedItem: any = null;
    setState((prev) => {
      const list = [...(prev[collection] as any[])];
      if (id) {
        const idx = list.findIndex((x) => x.id === id);
        if (idx !== -1) {
          savedItem = { ...list[idx], ...data };
          list[idx] = savedItem;
        }
      } else {
        savedItem = {
          id: uid(),
          created: Date.now(),
          ...data,
          ...(collection === 'tasks' ? { done: false } : {})
        };
        list.push(savedItem);
      }
      return { ...prev, [collection]: list };
    });

    if (user && savedItem) {
      syncSaveItemToFirestore(collection, savedItem, user.uid);
    }
    showToast('Saved');
  };

  // Universal Delete
  const handleDeleteItem = (collection: CollectionKey, id: string) => {
    setState((prev) => ({
      ...prev,
      [collection]: (prev[collection] as any[]).filter((x) => x.id !== id)
    }));
    if (user) {
      syncDeleteItemFromFirestore(collection, id, user.uid);
    }
    showToast('Deleted');
  };

  // Setting updates
  const handleUpdateSetting = (key: keyof AppState, value: any) => {
    if (key === 'theme') {
      safeStartViewTransition(() => {
        setState((prev) => ({ ...prev, [key]: value }));
      });
    } else {
      setState((prev) => ({ ...prev, [key]: value }));
    }
    if (user) {
      syncUserProfileToFirestore({ [key]: value }, user.uid);
    }
    showToast('Saved');
  };

  // Reset data
  const handleResetAllData = () => {
    const clean = {
      ...getDefaultState(),
      name: '',
      habits: [],
      tasks: [],
      goals: [],
      activity: [],
      sleep: [],
      wlogs: [],
      meals: [],
      journal: [],
      done: {},
      read: {}
    };
    setState(clean);
    if (user) {
      syncUserProfileToFirestore({
        name: '',
        done: {},
        read: {}
      }, user.uid);
    }
    showToast('All data erased');
  };

  // Notifications
  const handleMarkAllRead = () => {
    const td = today();
    const readMap: Record<string, number> = { ...state.read };
    state.tasks.forEach((t) => {
      readMap[`task-${t.id}-${td}`] = 1;
    });
    readMap[`habit-${td}-${state.habits.length}`] = 1;
    readMap['welcome-note'] = 1;
    setState((prev) => ({ ...prev, read: readMap }));
    if (user) {
      syncUserProfileToFirestore({ read: readMap }, user.uid);
    }
    showToast('All marked as read');
  };

  const handleMarkNotificationRead = (id: string, page: NavigationPage) => {
    const readMap = { ...state.read, [id]: 1 };
    setState((prev) => ({
      ...prev,
      read: readMap
    }));
    if (user) {
      syncUserProfileToFirestore({ read: readMap }, user.uid);
    }
    navigateTo(page);
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === currentPage) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0e0e10] text-[#151515] dark:text-[#f2f2f4] transition-colors duration-200">
      {/* Lock Gate if locked */}
      {locked && <Gate onUnlock={handleUnlock} />}

      {/* Main App Container */}
      <div className={`transition-opacity duration-300 ${locked ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        {/* Sidebar Dock */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={navigateTo}
          expanded={!!state.sbx}
          onToggleExpand={() => {
            const nextSbx = !state.sbx;
            setState((prev) => ({ ...prev, sbx: nextSbx }));
            if (user) {
              syncUserProfileToFirestore({ sbx: nextSbx }, user.uid);
            }
          }}
          onLock={handleLock}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main 
          className={`px-4 sm:px-8 pt-5 pb-10 md:pb-12 max-w-[1400px] mx-auto transition-all duration-300 ${
            state.sbx ? 'md:ml-[252px]' : 'md:ml-[96px]'
          }`}
        >
          {/* Top Bar */}
          <TopBar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            currentPage={currentPage}
            pageTitle={currentNav.label}
            state={state}
            onOpenSearch={() => setSearchOpen(true)}
            onNavigate={navigateTo}
            onToggleTheme={handleToggleTheme}
            isDark={isDark}
            onLock={handleLock}
            onMarkAllRead={handleMarkAllRead}
            onMarkNotificationRead={handleMarkNotificationRead}
            user={user}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            syncStatus={syncStatus}
          />

          {/* Active View Router */}
          <div className="page-soothing-fade" key={currentPage}>
            {currentPage === 'overview' && (
              <OverviewView
                state={state}
                onNavigate={navigateTo}
                onToggleHabit={handleToggleHabit}
                onToggleTask={handleToggleTask}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'health' && (
              <HealthView
                state={state}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'habits' && (
              <HabitsView
                state={state}
                onToggleHabit={handleToggleHabit}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'activity' && (
              <ActivityView
                state={state}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'sleep' && (
              <SleepView
                state={state}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'nutrition' && (
              <NutritionView
                state={state}
                onQuickAddWater={handleQuickAddWater}
                onUndoLastWater={handleUndoLastWater}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'journal' && (
              <JournalView
                state={state}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'tasks' && (
              <TasksView
                state={state}
                onToggleTask={handleToggleTask}
                onOpenAdd={(c) => setModalConfig({ open: true, collection: c, item: null })}
                onOpenEdit={(c, item) => setModalConfig({ open: true, collection: c, item })}
                onDelete={handleDeleteItem}
              />
            )}

            {currentPage === 'analytics' && (
              <AnalyticsView state={state} />
            )}

            {currentPage === 'settings' && (
              <SettingsView
                state={state}
                onUpdateSetting={handleUpdateSetting}
                onResetAllData={handleResetAllData}
                onLock={handleLock}
                user={user}
                onSignIn={handleSignIn}
                onSignOut={handleSignOut}
                syncStatus={syncStatus}
              />
            )}
          </div>
        </main>
      </div>

      {/* Quick Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        state={state}
        onNavigate={navigateTo}
      />

      {/* Universal Modal Form */}
      <ModalForm
        isOpen={modalConfig.open}
        collection={modalConfig.collection}
        editItem={modalConfig.item}
        onClose={() => setModalConfig({ open: false, collection: null, item: null })}
        onSave={handleSaveItem}
      />

      {/* Floating Centered Toast Banner */}
      <div 
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold shadow-xl transition-all duration-300 pointer-events-none ${
          toastMessage ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'
        }`}
      >
        {toastMessage}
      </div>
    </div>
  );
}
