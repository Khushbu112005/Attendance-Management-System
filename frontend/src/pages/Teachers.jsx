import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Search, 
  Trash2, 
  Edit3, 
  UserSquare2, 
  X,
  AlertTriangle,
  Mail,
  UserCheck,
  ShieldAlert,
  Plus
} from 'lucide-react';
import api from '../utils/api';
import { TableSkeleton } from '../components/Skeleton';

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState(null); // If editing
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState(null);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/teachers');
      setTeachers(response.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load teachers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Update Status directly via switch
  const handleStatusToggle = async (teacher) => {
    const newStatus = teacher.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await api.put(`/teachers/${teacher._id}`, { status: newStatus });
      toast.success(`${teacher.name} status updated to ${newStatus}`);
      fetchTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating activation status');
    }
  };

  // Delete Handlers
  const handleDeleteClick = (teacher) => {
    setTeacherToDelete(teacher);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!teacherToDelete) return;
    try {
      await api.delete(`/teachers/${teacherToDelete._id}`);
      toast.success(`${teacherToDelete.name} deleted successfully`);
      fetchTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting teacher');
    } finally {
      setIsDeleteOpen(false);
      setTeacherToDelete(null);
    }
  };

  // Add/Edit Handlers
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const handleAddClick = () => {
    setCurrentTeacher(null);
    reset({
      name: '',
      email: '',
      password: '',
    });
    setIsFormOpen(true);
  };

  const handleEditClick = (teacher) => {
    setCurrentTeacher(teacher);
    reset({
      name: teacher.name,
      email: teacher.email,
    });
    setIsFormOpen(true);
  };

  const onFormSubmit = async (data) => {
    try {
      if (currentTeacher) {
        // Edit mode
        await api.put(`/teachers/${currentTeacher._id}`, {
          name: data.name,
          email: data.email,
        });
        toast.success('Teacher details updated successfully');
      } else {
        // Add mode
        await api.post('/teachers', data);
        toast.success('Teacher account created successfully');
      }
      setIsFormOpen(false);
      fetchTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving teacher details');
    }
  };

  // Filter list by search term
  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
          Staff Directory
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Manage teacher accounts, activate/deactivate access rights, and edit faculty details.
        </p>
      </div>

      {/* Search Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto">
          <div className="relative w-full sm:w-80 shadow-sm rounded-xl">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by teacher name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-700 dark:text-white text-xs"
            />
          </div>
          
          <button
            onClick={handleAddClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Add Teacher</span>
          </button>
        </div>
        
        <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
          Total Faculty: {filteredTeachers.length}
        </span>
      </div>

      {/* Table Section */}
      {loading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : filteredTeachers.length === 0 ? (
        <div className="glass-panel p-16 text-center">
          <UserSquare2 className="w-14 h-14 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="mt-4 font-display font-bold text-lg text-slate-800 dark:text-slate-200">
            No Teachers Registered
          </h3>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            Try checking the search keyword or wait for teachers to register through the signup page.
          </p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-900/60 border-b border-slate-200/50 dark:border-slate-800/50">
                  <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Teacher
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Email Address
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Account Status
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map((teacher) => (
                  <tr 
                    key={teacher._id} 
                    className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200/30 dark:border-indigo-800/30 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
                          {teacher.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                          {teacher.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-slate-500 dark:text-slate-400">
                      {teacher.email}
                    </td>
                    <td className="p-4">
                      {/* Status Toggle switch */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleStatusToggle(teacher)}
                          className={`
                            relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer
                            ${teacher.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}
                          `}
                        >
                          <span
                            className={`
                              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                              ${teacher.status === 'Active' ? 'translate-x-6' : 'translate-x-1'}
                            `}
                          />
                        </button>
                        <span className={`text-xs font-bold uppercase tracking-wide
                          ${teacher.status === 'Active' ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'}
                        `}>
                          {teacher.status}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(teacher)}
                          className="p-1.5 rounded-lg text-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
                          title="Edit details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(teacher)}
                          className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                          title="Delete Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8 relative">
            <button 
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200/50 dark:border-slate-800/50">
              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">
                {currentTeacher ? 'Edit Staff Profile' : 'Add New Teacher'}
              </h3>
            </div>

            <form onSubmit={handleSubmit(onFormSubmit)} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('name', { required: 'Teacher name is required' })}
                  className="mt-1.5 block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm"
                />
                {errors.name && <p className="mt-1 text-[11px] text-rose-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    }
                  })}
                  className="mt-1.5 block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm"
                />
                {errors.email && <p className="mt-1 text-[11px] text-rose-500">{errors.email.message}</p>}
              </div>

              {!currentTeacher && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <input
                    type="password"
                    {...register('password', { 
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                    className="mt-1.5 block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm"
                  />
                  {errors.password && <p className="mt-1 text-[11px] text-rose-500">{errors.password.message}</p>}
                </div>
              )}

              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow transition-all"
                >
                  {currentTeacher ? 'Save Changes' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center flex-shrink-0">
                <ShieldAlert className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-display font-bold text-lg">
                Delete Faculty Account?
              </h3>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Are you sure you want to delete <strong>{teacherToDelete?.name}</strong>'s account? They will lose access to the system immediately. This action is irreversible.
            </p>
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 rounded-xl transition-colors border border-slate-200 dark:border-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teachers;
