import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Users, 
  UserCheck, 
  UserX, 
  CalendarCheck2, 
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton, TableSkeleton } from '../components/Skeleton';

const TeacherDashboard = () => {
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
      toast.error('Error loading dashboard stats');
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  const { stats, recentActivities } = data || {};

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
            Teacher Hub
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Monitor and record student attendance profiles.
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
            <span>Mark Attendance</span>
          </Link>
        </div>
      </div>

      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Students */}
        <div className="glass-panel p-6 hover:translate-y-[-2px] transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Enrolled Students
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
            Registered across all school divisions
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
            Students checked present today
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
            Students checked absent today
          </p>
        </div>
      </div>

      {/* Timeline list of recent markings */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">
              Recent Attendance Timelines
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Check out the latest classroom attendance submissions.
            </p>
          </div>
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
            <div className="py-12 text-center">
              <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                No attendance submissions recorded yet
              </p>
            </div>
          ) : (
            recentActivities?.map((activity, index) => (
              <div 
                key={index} 
                className="flex justify-between items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-800/35 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-500 flex items-center justify-center">
                    <Clock className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-250">
                      Class {activity.class} - {activity.section}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Session date: {new Date(activity.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 uppercase tracking-wide">
                    Recorded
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
    </div>
  );
};

export default TeacherDashboard;
