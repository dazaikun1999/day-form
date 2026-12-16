import React, { useEffect } from 'react';
import { 
  Home, 
  Heart, 
  CheckCircle2, 
  Activity as ActivityIcon, 
  Moon, 
  Droplets, 
  BookOpen, 
  CheckSquare, 
  TrendingUp, 
  Settings, 
  Lock,
  ChevronRight,
  ChevronLeft,
  Sun,
  X
} from 'lucide-react';
import { NavigationPage } from '../types';

interface SidebarProps {
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  expanded: boolean;
  onToggleExpand: () => void;
  onLock: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  expanded,
  onToggleExpand,
  onLock,
  isDark,
  onToggleTheme,
  mobileOpen = false,
  onCloseMobile
}) => {
  // Close drawer on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen && onCloseMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const getIcon = (id: NavigationPage, size = 18) => {
    switch (id) {
      case 'overview': return <Home size={size} />;
      case 'health': return <Heart size={size} />;
      case 'habits': return <CheckCircle2 size={size} />;
      case 'activity': return <ActivityIcon size={size} />;
      case 'sleep': return <Moon size={size} />;
      case 'nutrition': return <Droplets size={size} />;
      case 'journal': return <BookOpen size={size} />;
      case 'tasks': return <CheckSquare size={size} />;
      case 'analytics': return <TrendingUp size={size} />;
      case 'settings': return <Settings size={size} />;
    }
  };

  const navItems: { id: NavigationPage; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'health', label: 'My Health' },
    { id: 'habits', label: 'Habits & Routines' },
    { id: 'activity', label: 'Activity & Exercise' },
    { id: 'sleep', label: 'Sleep & Recovery' },
    { id: 'nutrition', label: 'Nutrition & Water' },
    { id: 'journal', label: 'Journal & Mood' },
    { id: 'tasks', label: 'Tasks & Goals' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' }
  ];

  const handleMobileSelect = (id: NavigationPage) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Desktop Floating Dark Sidebar Dock */}
      <aside 
        aria-label="Main navigation"
        className={`hidden md:flex fixed left-4 top-4 bottom-4 z-40 bg-[#050505] text-[#9a9aa2] rounded-[22px] border border-[#222] flex-col py-4 transition-all duration-300 shadow-2xl ${
          expanded ? 'w-[220px] px-3 items-stretch' : 'w-[64px] px-0 items-center'
        }`}
      >
        {/* Brand Logo */}
        <div className={`mb-3.5 select-none ${expanded ? 'px-3' : 'text-center'}`}>
          <span className="text-white font-extrabold text-xl tracking-tight">D.</span>
          {expanded && <span className="text-white text-xs tracking-wider ml-1.5 font-bold uppercase opacity-80">Dayform</span>}
        </div>

        {/* Nav Buttons */}
        <div className="flex flex-col gap-1.5 flex-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center h-10 rounded-xl transition-all cursor-pointer select-none active:scale-[0.98] ${
                  expanded ? 'px-3 gap-3 w-full justify-start' : 'w-10 justify-center mx-auto'
                } ${
                  isActive
                    ? 'bg-white text-[#050505] font-medium shadow-sm'
                    : 'text-[#9a9aa2] hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <span className="flex-none">{getIcon(item.id)}</span>
                {expanded && (
                  <span className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Toggle Expand / Collapse */}
          <button
            onClick={onToggleExpand}
            title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className={`flex items-center h-10 rounded-xl text-[#9a9aa2] hover:text-white hover:bg-[#1a1a1a] transition-all cursor-pointer mt-1 ${
              expanded ? 'px-3 gap-3 w-full justify-start' : 'w-10 justify-center mx-auto'
            }`}
          >
            <span className="flex-none">
              {expanded ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </span>
            {expanded && (
              <span className="text-[13px] whitespace-nowrap">Collapse sidebar</span>
            )}
          </button>
        </div>

        {/* Bottom Theme & Lock Controls */}
        <div className="pt-2 border-t border-[#1e1e1e] flex flex-col gap-1">
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`flex items-center h-10 rounded-xl text-[#9a9aa2] hover:text-white hover:bg-[#1a1a1a] transition-all cursor-pointer ${
                expanded ? 'px-3 gap-3 w-full justify-start' : 'w-10 justify-center mx-auto'
              }`}
            >
              <span className="flex-none">
                {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
              </span>
              {expanded && (
                <span className="text-[13px] whitespace-nowrap">
                  {isDark ? 'Light mode' : 'Dark mode'}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onLock}
            title="Lock dashboard"
            aria-label="Lock dashboard"
            className={`flex items-center h-10 rounded-xl text-[#9a9aa2] hover:text-white hover:bg-[#1a1a1a] transition-all cursor-pointer ${
              expanded ? 'px-3 gap-3 w-full justify-start' : 'w-10 justify-center mx-auto'
            }`}
          >
            <span className="flex-none"><Lock size={18} /></span>
            {expanded && (
              <span className="text-[13px] whitespace-nowrap">Lock space</span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Smooth Hamburger Drawer Menu */}
      <div 
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop overlay */}
        <div 
          onClick={onCloseMobile}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Slide-out Drawer Panel */}
        <div 
          className={`absolute left-0 top-0 bottom-0 w-[280px] max-w-[85vw] bg-[#09090b] text-[#9a9aa2] border-r border-[#222] shadow-2xl flex flex-col p-5 transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          role="dialog"
          aria-label="Navigation drawer"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#202024]">
            <div className="flex items-center gap-2">
              <span className="text-white font-extrabold text-xl tracking-tight">D.</span>
              <span className="text-white text-sm font-bold tracking-wider uppercase opacity-90">DAYFORM</span>
            </div>

            <button
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9a9aa2] hover:text-white hover:bg-[#1e1e24] cursor-pointer transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1 flex-1 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMobileSelect(item.id)}
                  className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-white text-[#050505] font-semibold shadow-xs'
                      : 'text-[#9a9aa2] hover:text-white hover:bg-[#18181b]'
                  }`}
                >
                  <span className="flex-none">{getIcon(item.id, 18)}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Drawer Footer Actions */}
          <div className="pt-3 mt-2 border-t border-[#202024] flex flex-col gap-1.5">
            {onToggleTheme && (
              <button
                onClick={() => {
                  onToggleTheme();
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#9a9aa2] hover:text-white hover:bg-[#18181b] transition-colors cursor-pointer"
              >
                {isDark ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} />}
                <span>{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</span>
              </button>
            )}

            <button
              onClick={() => {
                if (onCloseMobile) onCloseMobile();
                onLock();
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#9a9aa2] hover:text-white hover:bg-[#18181b] transition-colors cursor-pointer"
            >
              <Lock size={17} />
              <span>Lock dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
