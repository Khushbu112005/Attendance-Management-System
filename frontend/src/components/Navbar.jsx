import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Compute page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Dashboard Analytics';
    if (path.includes('students')) return 'Student Directory';
    if (path.includes('teachers')) return 'Staff Directory';
    if (path.includes('attendance/mark')) return 'Mark Daily Attendance';
    if (path.includes('attendance/edit')) return 'Modify Saved Attendance';
    if (path.includes('attendance/report')) return 'Attendance Reports & Logs';
    return 'School Management System';
  };

  const getTodayDateString = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <header className="flex items-center justify-between h-20 px-6 bg-white/70 dark:bg-[#0b0f19]/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Toggle menu button on mobile */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white lg:hidden transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Dynamic Page Title */}
        <div>
          <h2 className="font-display font-bold text-xl text-slate-800 dark:text-slate-50">
            {getPageTitle()}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
            Welcome back, {user?.name || 'User'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Current Date Display */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/30 dark:border-slate-800/30 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Calendar className="w-4 h-4 text-primary-500" />
          <span>{getTodayDateString()}</span>
        </div>

        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/30 dark:border-slate-800/30 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-all duration-200"
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          ) : (
            <Sun className="w-5 h-5 text-amber-400" />
          )}
        </button>

        {/* Quick User Avatar */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-indigo-500 text-white font-bold flex items-center justify-center shadow-md shadow-primary-500/10">
            {(user?.name || 'User').charAt(0).toUpperCase()}
          </div>
          <div className="hidden xl:block">
            <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 leading-tight">
              {user?.name}
            </p>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
