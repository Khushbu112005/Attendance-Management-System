import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown,
  GraduationCap,
  X,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { TableSkeleton } from '../components/Skeleton';

const Students = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  // API State
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  // Filters and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Metadata for filter dropdowns
  const [classesList, setClassesList] = useState([]);
  const [sectionsList, setSectionsList] = useState([]);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null); // If editing
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [studentToView, setStudentToView] = useState(null);

  // Debouncing Search Input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchMetadata = async () => {
    try {
      const response = await api.get('/students/meta/classes-sections');
      setClassesList(response.data.classes || []);
      setSectionsList(response.data.sections || []);
    } catch (error) {
      console.error('Error fetching meta:', error);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8,
        search: debouncedSearch,
        class: selectedClass,
        section: selectedSection,
        sortBy,
        sortOrder,
      };
      const response = await api.get('/students', { params });
      setStudents(response.data.students || []);
      setTotalPages(response.data.pages || 1);
      setTotalStudents(response.data.total || 0);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Could not load student list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, debouncedSearch, selectedClass, selectedSection, sortBy, sortOrder]);

  useEffect(() => {
    fetchMetadata();
  }, [students]); // Reload metadata when list changes so new class filters load

  // Sort helper
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Student Delete Handler
  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      await api.delete(`/students/${studentToDelete._id}`);
      toast.success(`${studentToDelete.name} deleted successfully`);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting student');
    } finally {
      setIsDeleteOpen(false);
      setStudentToDelete(null);
    }
  };

  // Form State and Submission for Add / Edit Student
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const handleAddClick = () => {
    setCurrentStudent(null);
    reset({
      name: '',
      rollNumber: '',
      studentId: '',
      class: '',
      section: '',
    });
    setIsFormOpen(true);
  };

  const handleEditClick = (student) => {
    setCurrentStudent(student);
    reset({
      name: student.name,
      rollNumber: student.rollNumber,
      studentId: student.studentId,
      class: student.class,
      section: student.section,
    });
    setIsFormOpen(true);
  };

  const handleViewClick = (student) => {
    setStudentToView(student);
    setIsViewOpen(true);
  };

  const onFormSubmit = async (data) => {
    try {
      if (currentStudent) {
        // Edit student
        await api.put(`/students/${currentStudent._id}`, data);
        toast.success('Student details updated successfully');
      } else {
        // Create student
        await api.post('/students', data);
        toast.success('New student added successfully');
      }
      setIsFormOpen(false);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error processing request');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
            Student Management
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            View, search, and manage student enrollments.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleAddClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 hover:scale-[1.01] transition-all cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Add Student</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80 shadow-sm rounded-xl">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name, roll, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-700 dark:text-white text-xs"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          {/* Class Select */}
          <select
            value={selectedClass}
            onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800/85 bg-white dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <option value="">All Classes</option>
            {classesList.map((cls) => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>

          {/* Section Select */}
          <select
            value={selectedSection}
            onChange={(e) => { setSelectedSection(e.target.value); setPage(1); }}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800/85 bg-white dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <option value="">All Sections</option>
            {sectionsList.map((sec) => (
              <option key={sec} value={sec}>Section {sec}</option>
            ))}
          </select>

          {/* Clear Filters helper */}
          {(selectedClass || selectedSection || searchTerm) && (
            <button
              onClick={() => { setSelectedClass(''); setSelectedSection(''); setSearchTerm(''); }}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:underline transition-colors px-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Student Directory Table */}
      {loading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : students.length === 0 ? (
        <div className="glass-panel p-16 text-center">
          <FolderOpen className="w-14 h-14 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="mt-4 font-display font-bold text-lg text-slate-700 dark:text-slate-200">
            No Students Found
          </h3>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            We couldn't find any student entries matching the current filters or search terms.
          </p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-900/60 border-b border-slate-200/50 dark:border-slate-800/50">
                  <th 
                    onClick={() => handleSort('name')}
                    className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-slate-200/30 dark:hover:bg-slate-800/50 transition-colors select-none"
                  >
                    <div className="flex items-center gap-1">
                      <span>Student Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('rollNumber')}
                    className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-slate-200/30 dark:hover:bg-slate-800/50 transition-colors select-none"
                  >
                    <div className="flex items-center gap-1">
                      <span>Roll Number</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('studentId')}
                    className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-slate-200/30 dark:hover:bg-slate-800/50 transition-colors select-none"
                  >
                    <div className="flex items-center gap-1">
                      <span>Student ID</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('class')}
                    className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-slate-200/30 dark:hover:bg-slate-800/50 transition-colors select-none"
                  >
                    <div className="flex items-center gap-1">
                      <span>Class & Section</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr 
                    key={student._id} 
                    className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-50 to-indigo-50 dark:from-primary-950/20 dark:to-indigo-950/20 border border-slate-200/30 dark:border-slate-800/30 text-primary-600 dark:text-primary-400 font-bold flex items-center justify-center text-xs">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                          {student.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {student.rollNumber}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {student.studentId}
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40">
                        {student.class} - {student.section}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewClick(student)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => handleEditClick(student)}
                              className="p-1.5 rounded-lg text-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
                              title="Edit details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(student)}
                              className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                              title="Delete Student"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Showing {students.length} of {totalStudents} students
            </span>
            <div className="flex gap-2.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <div className="flex items-center text-xs font-bold text-slate-600 dark:text-slate-300 px-2">
                Page {page} of {totalPages}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Form Panel (Add / Edit Student) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#0b0f19] border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl animate-slide-in p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                  <GraduationCap className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">
                    {currentStudent ? 'Edit Student' : 'New Student'}
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    {currentStudent ? 'Modify registration profiles' : 'Register a student into the system'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onFormSubmit)} className="mt-6 space-y-5 flex-1">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('name', { required: 'Student name is required' })}
                  className="mt-1.5 block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm"
                  placeholder="Bobby Axelrod"
                />
                {errors.name && <p className="mt-1 text-[11px] text-rose-500">{errors.name.message}</p>}
              </div>

              {/* Roll Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Roll Number
                </label>
                <input
                  type="text"
                  {...register('rollNumber', { required: 'Roll number is required' })}
                  className="mt-1.5 block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm font-mono"
                  placeholder="ROL-001"
                />
                {errors.rollNumber && <p className="mt-1 text-[11px] text-rose-500">{errors.rollNumber.message}</p>}
              </div>

              {/* Student ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Student ID
                </label>
                <input
                  type="text"
                  {...register('studentId', { required: 'Student ID is required' })}
                  className="mt-1.5 block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm font-mono"
                  placeholder="STU-54910"
                />
                {errors.studentId && <p className="mt-1 text-[11px] text-rose-500">{errors.studentId.message}</p>}
              </div>

              {/* Class & Section Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Class
                  </label>
                  <input
                    type="text"
                    {...register('class', { required: 'Class is required' })}
                    className="mt-1.5 block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm"
                    placeholder="10"
                  />
                  {errors.class && <p className="mt-1 text-[11px] text-rose-500">{errors.class.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Section
                  </label>
                  <input
                    type="text"
                    {...register('section', { required: 'Section is required' })}
                    className="mt-1.5 block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-800 dark:text-white text-sm uppercase"
                    placeholder="A"
                  />
                  {errors.section && <p className="mt-1 text-[11px] text-rose-500">{errors.section.message}</p>}
                </div>
              </div>

              <div className="flex gap-4 pt-6 mt-6 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="w-1/2 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow transition-all"
                >
                  {currentStudent ? 'Save Changes' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8 animate-fade-in">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-display font-bold text-lg">
                Delete Student Record?
              </h3>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Are you sure you want to delete <strong>{studentToDelete?.name}</strong>? This action is permanent and will cascade to delete all associated attendance history records.
            </p>
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 rounded-xl transition-colors border border-slate-200 dark:border-slate-800"
              >
                No, Keep
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Student Details Modal */}
      {isViewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8 relative animate-fade-in">
            <button 
              onClick={() => setIsViewOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-200/50 dark:border-slate-800/50">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-650 text-white font-bold flex items-center justify-center text-lg">
                {studentToView?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-slate-800 dark:text-white">
                  {studentToView?.name}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400 uppercase tracking-wide">
                  Enrolled
                </span>
              </div>
            </div>
            
            <div className="mt-5 space-y-3.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Roll Number:</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{studentToView?.rollNumber}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Student ID:</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{studentToView?.studentId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Class:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{studentToView?.class}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Section:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{studentToView?.section}</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
              <button
                onClick={() => setIsViewOpen(false)}
                className="w-full py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
