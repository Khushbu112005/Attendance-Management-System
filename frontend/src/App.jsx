import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import MarkAttendance from './pages/MarkAttendance';
import EditAttendance from './pages/EditAttendance';
import AttendanceReport from './pages/AttendanceReport';

// Root Redirect Helper
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user) {
    return user.role === 'Admin' ? (
      <Navigate to="/admin/dashboard" replace />
    ) : (
      <Navigate to="/teacher/dashboard" replace />
    );
  }

  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Toast Notification Provider */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#1e293b',
              color: '#fff',
              fontSize: '13px',
              fontWeight: '600',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Secure Layout Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Teacher']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Admin Dashboard */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Teacher Dashboard */}
            <Route
              path="/teacher/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Teacher']}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />

            {/* Common Directory Paths */}
            <Route path="/students" element={<Students />} />
            
            {/* Admin Only Faculty Management */}
            <Route
              path="/teachers"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <Teachers />
                </ProtectedRoute>
              }
            />

            {/* Attendance Marking / Editing / Reports */}
            <Route path="/attendance/mark" element={<MarkAttendance />} />
            <Route path="/attendance/edit" element={<EditAttendance />} />
            <Route path="/attendance/report" element={<AttendanceReport />} />
          </Route>

          {/* Fallback Redirections */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
