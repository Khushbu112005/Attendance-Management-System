import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Users, 
  UserCheck, 
  UserX, 
  UserSquare2, 
  Percent, 
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton, ChartSkeleton, TableSkeleton } from '../components/Skeleton';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const response = await api.get('/attendance/dashboard/stats');
      setData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Error fetching dashboard statistics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><ChartSkeleton /></div>
          <div><ChartSkeleton /></div>
        </div>
        <TableSkeleton />
      </div>
    );
  }

  const { stats, recentActivities, newlyRegisteredTeachers, trends } = data || {};

  // Donut chart data for Present vs Absent
  const pieData = [
    { name: 'Present Today', value: stats?.presentToday || 0, color: '#3b82f6' }, // Primary 500
    { name: 'Absent Today', value: stats?.absentToday || 0, color: '#f43f5e' } // Rose 500
  ];
  // Filter out zero elements so chart doesn't render weirdly if empty
  const activePieData = pieData.filter(d => d.value > 0);

  // Fallback pie data if no attendance marked today
  const hasAttendanceToday = (stats?.presentToday + stats?.absentToday) > 0;
  const displayPieData = hasAttendanceToday ? activePieData : [{ name: 'No Data Today', value: 1, color: '#94a3b8' }];

  return (
    <div className="space-y-6">
      {/* Welcome and Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
            System Overview
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Real-time operations dashboard for school attendance administration.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-slate-400 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <Link
            to="/attendance/mark"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Session</span>
          </Link>
        </div>
      </div>

      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* Total Students */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Students
              </span>
              <h3 className="font-display font-extrabold text-2xl text-slate-800 dark:text-white">
                {stats?.totalStudents}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-500">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
            Enrolled in classes
          </p>
        </div>

        {/* Total Teachers */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Staff
              </span>
              <h3 className="font-display font-extrabold text-2xl text-slate-800 dark:text-white">
                {stats?.totalTeachers}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500">
              <UserSquare2 className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
            Active faculty accounts
          </p>
        </div>

        {/* Present Today */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Present Today
              </span>
              <h3 className="font-display font-extrabold text-2xl text-emerald-500">
                {stats?.presentToday}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
            Checked in today
          </p>
        </div>

        {/* Absent Today */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Absent Today
              </span>
              <h3 className="font-display font-extrabold text-2xl text-rose-500">
                {stats?.absentToday}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-500">
              <UserX className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
            Recorded absent today
          </p>
        </div>

        {/* Attendance Rate */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Attendance Rate
              </span>
              <h3 className="font-display font-extrabold text-2xl text-primary-500">
                {stats?.attendancePercentage}%
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-950/30 text-primary-500">
              <Percent className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-primary-500 rounded-full" style={{ width: `${stats?.attendancePercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Graphical Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">
                Attendance Rate Trends
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                Historical class attendance percentage over the last 7 calendar days.
              </p>
            </div>
          </div>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="dateLabel" tickLine={false} axisLine={false} stroke="#94a3b8" />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid rgba(226, 232, 240, 0.5)',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    color: '#1e293b' 
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="percentage" 
                  name="Rate (%)"
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPercentage)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Present vs Absent Donut Chart */}
        <div className="glass-panel p-6 flex flex-col space-y-4">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">
              Daily Distribution
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Ratio of present vs absent registrations today.
            </p>
          </div>
          <div className="flex-1 h-64 w-full flex flex-col justify-center items-center relative">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={displayPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {displayPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Donut Inside Value */}
            <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none mt-[-20px]">
              <span className="font-display font-extrabold text-2xl text-slate-800 dark:text-white">
                {hasAttendanceToday ? `${stats?.attendancePercentage}%` : 'N/A'}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {hasAttendanceToday ? 'Rate Today' : 'No Entries'}
              </span>
            </div>

            {/* Custom Legend */}
            <div className="flex gap-4 text-xs font-semibold mt-2 justify-center">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-500 dark:text-slate-400">
                    {item.name} ({item.value})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Attendance Activity */}
        <div className="glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">
              Recent Attendance Runs
            </h3>
            <Link 
              to="/attendance/report"
              className="text-xs font-bold text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:underline"
            >
              <span>View reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {recentActivities?.length === 0 ? (
              <div className="py-10 text-center">
                <Calendar className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                  No attendance runs recorded yet
                </p>
              </div>
            ) : (
              recentActivities?.map((activity, index) => (
                <div 
                  key={index} 
                  className="flex justify-between items-center p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-500 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Class {activity.class} - {activity.section}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        Session date: {new Date(activity.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 uppercase tracking-wide">
                      Marked
                    </span>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      {new Date(activity.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Newly Registered Teachers */}
        <div className="glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">
              Newly Registered Staff
            </h3>
            <Link 
              to="/teachers"
              className="text-xs font-bold text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:underline"
            >
              <span>Manage directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {newlyRegisteredTeachers?.length === 0 ? (
              <div className="py-10 text-center">
                <UserSquare2 className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                  No staff registrations yet
                </p>
              </div>
            ) : (
              newlyRegisteredTeachers?.map((teacher, index) => (
                <div 
                  key={teacher._id} 
                  className="flex justify-between items-center p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center font-bold text-xs">
                      {teacher.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {teacher.name}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        {teacher.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide
                      ${teacher.status === 'Active' 
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' 
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}
                    `}>
                      {teacher.status}
                    </span>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      Joined {new Date(teacher.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
