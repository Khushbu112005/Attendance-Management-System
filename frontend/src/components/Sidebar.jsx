import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserCog, 
  CalendarCheck, 
  CalendarRange, 
  FilePieChart, 
  LogOut,
  GraduationCap,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: user?.role === 'Admin' ? '/admin/dashboard' : '/teacher/dashboard',
      icon: LayoutDashboard,
      roles: ['Admin', 'Teacher']
    },
    {
      name: 'Student Directory',
      path: '/students',
      icon: Users,
      roles: ['Admin', 'Teacher']
    },
    {
      name: 'Staff Directory',
      path: '/teachers',
      icon: UserCog,
      roles: ['Admin'] // Admin Only
    },
    {
      name: 'Mark Attendance',
      path: '/attendance/mark',
      icon: CalendarCheck,
      roles: ['Admin', 'Teacher']
    },
    {
      name: 'Edit Attendance',
      path: '/attendance/edit',
      icon: CalendarRange,
      roles: ['Admin', 'Teacher']
    },
    {
      name: 'Attendance Reports',
      path: '/attendance/report',
      icon: FilePieChart,
      roles: ['Admin', 'Teacher']
    }
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 flex flex-col w-72 sidebar-glass transition-transform duration-300 ease-in-out
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 shadow-md shadow-primary-500/20 text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight tracking-tight text-slate-800 dark:text-slate-100">
                SchoolERP
              </h1>
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-500">
                Attendance
              </span>
            </div>
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 mt-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/40 dark:border-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 font-semibold uppercase">
              {user?.name?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                {user?.email}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className={`
              text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide
              ${user?.role === 'Admin' 
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' 
                : 'bg-primary-50 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400'}
            `}>
              {user?.role}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Online
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 mt-6 space-y-1.5 overflow-y-auto no-scrollbar">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => lgHiddenToggle(toggleSidebar)}
                className={({ isActive }) => `
                  flex items-center gap-3.5 px-4 py-3.5 rounded-xl font-medium text-sm transition-all duration-200 group
                  ${isActive 
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25 dark:shadow-primary-500/10' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'}
                `}
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full gap-3 px-4 py-3.5 rounded-xl font-semibold text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/10 transition-colors duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

// Helper function to close sidebar on mobile navigation
const lgHiddenToggle = (toggleFunc) => {
  if (window.innerWidth < 1024) {
    toggleFunc();
  }
};

export default Sidebar;
