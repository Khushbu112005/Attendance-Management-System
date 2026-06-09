import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  Calendar, 
  ChevronRight, 
  GraduationCap, 
  CheckCircle, 
  XCircle,
  Save,
  AlertCircle,
  HelpCircle,
  FileCheck2
} from 'lucide-react';
import api from '../utils/api';

const MarkAttendance = () => {
  // Query inputs
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  // Dropdown lists
  const [classesList, setClassesList] = useState([]);
  const [sectionsList, setSectionsList] = useState([]);

  // Attendance state
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadedQuery, setLoadedQuery] = useState(null); // Keeps track of loaded class details
  const [saving, setSaving] = useState(false);
  const [alreadyMarked, setAlreadyMarked] = useState(false);

  // Default dropdown fallbacks if DB is empty
  const defaultClasses = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const defaultSections = ['A', 'B', 'C', 'D'];

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const response = await api.get('/students/meta/classes-sections');
        setClassesList(response.data.classes?.length ? response.data.classes : defaultClasses);
        setSectionsList(response.data.sections?.length ? response.data.sections : defaultSections);
      } catch (error) {
        setClassesList(defaultClasses);
        setSectionsList(defaultSections);
      }
    };
    fetchMeta();
  }, []);

  // Load students for marking
  const handleLoadStudents = async (e) => {
    e.preventDefault();
    if (!selectedClass || !selectedSection || !date) {
      toast.error('Please select date, class, and section');
      return;
    }

    setLoading(true);
    setAlreadyMarked(false);
    setStudents([]);
    setLoadedQuery(null);

    try {
      const response = await api.get('/attendance', {
        params: {
          date,
          class: selectedClass,
          section: selectedSection,
        },
      });

      setStudents(response.data.students || []);
      setAlreadyMarked(response.data.alreadyMarked || false);
      setLoadedQuery({ class: selectedClass, section: selectedSection, date });

      if (response.data.alreadyMarked) {
        toast.error('Attendance has already been marked for this date. Check the warning banner.');
      } else if (response.data.students?.length === 0) {
        toast.error('No students found in this class & section');
      } else {
        toast.success(`Loaded ${response.data.students.length} students`);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Error loading roster');
    } finally {
      setLoading(false);
    }
  };

  // Toggle individual student status
  const handleToggleStatus = (studentId) => {
    if (alreadyMarked) return; // Block toggling if already saved
    setStudents((prev) =>
      prev.map((student) =>
        student._id === studentId
          ? { ...student, status: student.status === 'Present' ? 'Absent' : 'Present' }
          : student
      )
    );
  };

  // Mark all present
  const handleMarkAllPresent = () => {
    if (alreadyMarked) return;
    setStudents((prev) => prev.map((s) => ({ ...s, status: 'Present' })));
    toast.success('Marked all students as Present');
  };

  // Mark all absent
  const handleMarkAllAbsent = () => {
    if (alreadyMarked) return;
    setStudents((prev) => prev.map((s) => ({ ...s, status: 'Absent' })));
    toast.error('Marked all students as Absent');
  };

  // Submit Attendance records
  const handleSaveAttendance = async () => {
    if (students.length === 0) return;
    setSaving(true);

    try {
      const records = students.map((s) => ({
        studentId: s._id,
        status: s.status,
      }));

      await api.post('/attendance/mark', {
        date: loadedQuery.date,
        class: loadedQuery.class,
        section: loadedQuery.section,
        records,
      });

      toast.success('Attendance saved successfully');
      setAlreadyMarked(true); // Invalidate mark ability
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Error saving attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome info */}
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
          Mark Attendance
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Select class parameters to load the student roster and log daily logs.
        </p>
      </div>

      {/* Selector Options Panel */}
      <form onSubmit={handleLoadStudents} className="glass-panel p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        {/* Date Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Select Date
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Calendar className="w-4 h-4" />
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-slate-200 dark:border-slate-800/85 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-700 dark:text-white text-xs cursor-pointer"
            />
          </div>
        </div>

        {/* Class Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Select Class
          </label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800/85 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-700 dark:text-slate-300 text-xs cursor-pointer"
          >
            <option value="">Choose Class</option>
            {classesList.map((cls) => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>
        </div>

        {/* Section Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Select Section
          </label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800/85 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-slate-700 dark:text-slate-300 text-xs cursor-pointer"
          >
            <option value="">Choose Section</option>
            {sectionsList.map((sec) => (
              <option key={sec} value={sec}>Section {sec}</option>
            ))}
          </select>
        </div>

        {/* Submit Load Roster */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 h-[38px]"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Load Student Roster</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Attendance marking board */}
      {loadedQuery && (
        <div className="space-y-6">
          {/* Duplicate Warning Banner */}
          {alreadyMarked && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/50 flex gap-3 text-xs text-amber-700 dark:text-amber-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-bold">Duplicate Attendance Warning</p>
                <p className="mt-0.5 leading-relaxed">
                  Attendance records for <strong>Class {loadedQuery.class}-{loadedQuery.section}</strong> on <strong>{new Date(loadedQuery.date).toLocaleDateString()}</strong> have already been submitted. Double markings are blocked. To modify these details, please navigate to the <strong>Edit Attendance</strong> tab.
                </p>
              </div>
            </div>
          )}

          {students.length > 0 && (
            <div className="glass-panel overflow-hidden">
              {/* Header Roster Info & Bulk Actions */}
              <div className="p-5 border-b border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
                <div>
                  <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm">
                    Class {loadedQuery.class} - Section {loadedQuery.section} (Roster: {students.length})
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                    Click toggles or select buttons to register attendance.
                  </p>
                </div>

                {!alreadyMarked && (
                  <div className="flex gap-2.5">
                    <button
                      onClick={handleMarkAllPresent}
                      className="px-3.5 py-1.5 border border-emerald-250 dark:border-emerald-900/80 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Mark All Present
                    </button>
                    <button
                      onClick={handleMarkAllAbsent}
                      className="px-3.5 py-1.5 border border-rose-250 dark:border-rose-900/80 bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Mark All Absent
                    </button>
                  </div>
                )}
              </div>

              {/* Roster Listing */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/30 dark:bg-slate-900/30 border-b border-slate-200/50 dark:border-slate-800/50">
                      <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                        Roll Number
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                        Student Name
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                        Student ID
                      </th>
                      <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider text-center">
                        Attendance Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const isPresent = student.status === 'Present';
                      return (
                        <tr 
                          key={student._id}
                          className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors"
                        >
                          <td className="p-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {student.rollNumber}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                                {student.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                                {student.name}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {student.studentId}
                          </td>
                          <td className="p-4 text-center">
                            {/* Present/Absent Click Toggle Switch */}
                            <button
                              onClick={() => handleToggleStatus(student._id)}
                              disabled={alreadyMarked}
                              className={`
                                inline-flex items-center justify-between gap-2.5 px-3 py-1.5 rounded-full font-bold text-xs shadow-sm border transition-all select-none
                                ${alreadyMarked ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}
                                ${isPresent 
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-400' 
                                  : 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400'}
                              `}
                            >
                              {isPresent ? (
                                <>
                                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                                  <span>PRESENT</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-4 h-4 text-rose-500" />
                                  <span>ABSENT</span>
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Roster Saving Footer */}
              {!alreadyMarked && (
                <div className="p-5 border-t border-slate-200/50 dark:border-slate-800/50 flex justify-end bg-slate-50/50 dark:bg-slate-900/40">
                  <button
                    onClick={handleSaveAttendance}
                    disabled={saving || students.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Attendance</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {students.length === 0 && !loading && (
            <div className="glass-panel p-16 text-center">
              <FileCheck2 className="w-14 h-14 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="mt-4 font-display font-bold text-base text-slate-700 dark:text-slate-200">
                Empty Class List
              </h3>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
                No student profiles are loaded. Please check that students are added to Class {loadedQuery.class} - Section {loadedQuery.section}.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
