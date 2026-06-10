import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  Calendar, 
  ChevronRight, 
  Users, 
  UserCheck, 
  UserX, 
  Percent,
  Printer,
  FileSpreadsheet,
  FileText,
  Search,
  Filter,
  FilePieChart
} from 'lucide-react';
import api from '../utils/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const AttendanceReport = () => {
  // Query inputs
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  // Dropdown lists
  const [classesList, setClassesList] = useState([]);
  const [sectionsList, setSectionsList] = useState([]);

  // Report state
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [loadedQuery, setLoadedQuery] = useState(null);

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

  // Fetch Report Data
  const handleGenerateReport = async (e) => {
    e.preventDefault();
    if (!selectedClass || !selectedSection || !date) {
      toast.error('Please select date, class, and section');
      return;
    }

    setLoading(true);
    setReportData(null);
    setLoadedQuery(null);

    try {
      const response = await api.get('/attendance/report', {
        params: {
          date,
          class: selectedClass,
          section: selectedSection,
        },
      });

      setReportData(response.data);
      setLoadedQuery({ class: selectedClass, section: selectedSection, date });
      toast.success('Report generated successfully');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Error generating report');
    } finally {
      setLoading(false);
    }
  };

  const getCombinedStudentList = () => {
    if (!reportData) return [];
    const { presentStudents, absentStudents } = reportData;
    return [
      ...presentStudents.map((s) => ({ ...s, status: 'Present' })),
      ...absentStudents.map((s) => ({ ...s, status: s.status === 'Absent' ? 'Absent' : 'Not Marked' })),
    ].sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (!reportData || !loadedQuery) return;
    try {
      const studentsList = getCombinedStudentList();
      const summary = reportData.summary;

      const wb = XLSX.utils.book_new();

      // Setup spreadsheet structure
      const wsData = [
        ['SCHOOL ERP - DAILY ATTENDANCE REPORT'],
        [],
        ['Report Parameter Details'],
        ['Date', loadedQuery.date],
        ['Class', `Class ${loadedQuery.class}`],
        ['Section', `Section ${loadedQuery.section}`],
        [],
        ['Attendance Summary Statistics'],
        ['Total Students', summary.totalStudents],
        ['Present Count', summary.presentCount],
        ['Absent Count (including unmarked)', summary.absentCount],
        ['Attendance Rate', `${summary.attendancePercentage}%`],
        [],
        ['Student Roster & Logs'],
        ['Roll Number', 'Student Name', 'Student ID', 'Attendance Status']
      ];

      studentsList.forEach((s) => {
        wsData.push([s.rollNumber, s.name, s.studentId, s.status]);
      });

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      
      // Auto width calculation helper
      const maxColWidth = wsData.reduce((w, row) => Math.max(w, row.length), 0);
      ws['!cols'] = Array.from({ length: maxColWidth }).map(() => ({ wch: 20 }));

      XLSX.utils.book_append_sheet(wb, ws, 'Attendance_Summary');

      XLSX.writeFile(
        wb, 
        `Attendance_Report_Class_${loadedQuery.class}_Sec_${loadedQuery.section}_Date_${loadedQuery.date}.xlsx`
      );
      toast.success('Excel file exported successfully');
    } catch (error) {
      console.error(error);
      toast.error('Could not export to Excel');
    }
  };

  // Export to PDF
  const handleExportPDF = () => {
    if (!reportData || !loadedQuery) return;
    try {
      const studentsList = getCombinedStudentList();
      const summary = reportData.summary;

      const doc = new jsPDF();

      // Page Title
      doc.setFontSize(20);
      doc.setFont('Helvetica', 'bold');
      doc.text('SCHOOL ERP SYSTEM', 14, 20);
      
      doc.setFontSize(14);
      doc.text('Daily Attendance Summary Report', 14, 28);

      // Metadatas
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Date: ${loadedQuery.date}`, 14, 38);
      doc.text(`Class: Class ${loadedQuery.class}`, 14, 44);
      doc.text(`Section: Section ${loadedQuery.section}`, 14, 50);

      // Summaries
      doc.setFont('Helvetica', 'bold');
      doc.text('Summary Metrics:', 130, 38);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Total Roster: ${summary.totalStudents}`, 130, 44);
      doc.text(`Present Students: ${summary.presentCount}`, 130, 50);
      doc.text(`Absent Students: ${summary.absentCount}`, 130, 56);
      doc.text(`Attendance Percentage: ${summary.attendancePercentage}%`, 130, 62);

      // Draw horizontal line separator
      doc.setDrawColor(200, 200, 200);
      doc.line(14, 68, 196, 68);

      // Table layout
      const tableRows = studentsList.map((s) => [
        s.rollNumber,
        s.name,
        s.studentId,
        s.status.toUpperCase(),
      ]);

      autoTable(doc, {
        startY: 72,
        head: [['Roll Number', 'Student Name', 'Student ID', 'Status']],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] }, // Tailwind Blue 500
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 70 },
          2: { cellWidth: 40 },
          3: { cellWidth: 35, halign: 'center' },
        },
      });

      doc.save(`Attendance_Report_Class_${loadedQuery.class}_Sec_${loadedQuery.section}_Date_${loadedQuery.date}.pdf`);
      toast.success('PDF report exported successfully');
    } catch (error) {
      console.error(error);
      toast.error('Could not export to PDF');
    }
  };

  // Trigger Native Print
  const handlePrint = () => {
    window.print();
  };

  const combinedStudents = getCombinedStudentList();
  const summary = reportData?.summary;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="print:hidden">
        <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
          Attendance Reports
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Generate date-specific analytics sheets and download PDF or Excel printouts.
        </p>
      </div>

      {/* Selector Options Panel */}
      <form onSubmit={handleGenerateReport} className="glass-panel p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end print:hidden">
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
                <span>Generate Analytics</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Printable Report Output Container */}
      {reportData && loadedQuery && (
        <div className="space-y-6">
          
          {/* Print specific header */}
          <div className="hidden print:block border-b-2 border-slate-300 pb-4">
            <h1 className="text-2xl font-bold font-display text-slate-900">SCHOOL ERP - ATTENDANCE REPORT</h1>
            <div className="mt-2 grid grid-cols-3 text-xs font-semibold text-slate-600">
              <div>Date: {loadedQuery.date}</div>
              <div>Class: Class {loadedQuery.class}</div>
              <div>Section: Section {loadedQuery.section}</div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 print:grid-cols-4">
            {/* Total Students */}
            <div className="glass-panel p-5 print:shadow-none print:border-slate-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Enrolled</span>
                <Users className="w-5 h-5 text-blue-500 print:hidden" />
              </div>
              <h3 className="font-display font-extrabold text-xl mt-2 text-slate-800 dark:text-white print:text-slate-900">
                {summary?.totalStudents}
              </h3>
            </div>

            {/* Present Count */}
            <div className="glass-panel p-5 print:shadow-none print:border-slate-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Present Count</span>
                <UserCheck className="w-5 h-5 text-emerald-500 print:hidden" />
              </div>
              <h3 className="font-display font-extrabold text-xl mt-2 text-emerald-500 print:text-emerald-600">
                {summary?.presentCount}
              </h3>
            </div>

            {/* Absent Count */}
            <div className="glass-panel p-5 print:shadow-none print:border-slate-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Absent Count</span>
                <UserX className="w-5 h-5 text-rose-500 print:hidden" />
              </div>
              <h3 className="font-display font-extrabold text-xl mt-2 text-rose-500 print:text-rose-600">
                {summary?.absentCount}
              </h3>
            </div>

            {/* Percentage */}
            <div className="glass-panel p-5 print:shadow-none print:border-slate-300">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Attendance Rate</span>
                <Percent className="w-5 h-5 text-primary-500 print:hidden" />
              </div>
              <h3 className="font-display font-extrabold text-xl mt-2 text-primary-500 print:text-primary-600">
                {summary?.attendancePercentage}%
              </h3>
            </div>
          </div>

          {/* Action Bar (Download & Print) */}
          <div className="glass-panel p-4 flex flex-wrap gap-3.5 items-center justify-between print:hidden">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <FilePieChart className="w-4 h-4 text-primary-500" />
              <span>Available Export Actions</span>
            </h4>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:scale-[1.01] transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-400" />
                <span>Print Report</span>
              </button>
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-emerald-200 dark:border-emerald-950 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-50 dark:hover:bg-emerald-950/15 hover:scale-[1.01] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                <span>Export Excel</span>
              </button>
              <button
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-750 hover:scale-[1.01] shadow-md shadow-primary-500/10 transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4 text-white" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Detailed Student Roster with status breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
            
            {/* Present Students sub-table */}
            <div className="glass-panel overflow-hidden print:shadow-none print:border-slate-300">
              <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-emerald-50/20 dark:bg-emerald-950/10 flex justify-between items-center">
                <h3 className="font-display font-bold text-emerald-700 dark:text-emerald-400 text-xs uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="w-4.5 h-4.5" />
                  <span>Present Students ({reportData.presentStudents.length})</span>
                </h3>
              </div>
              
              {reportData.presentStudents.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 font-semibold">No students marked present</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200/40 dark:border-slate-800/40 font-bold text-slate-400 dark:text-slate-400">
                        <th className="p-3">Roll</th>
                        <th className="p-3">Name</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.presentStudents.map((s) => (
                        <tr key={s._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                          <td className="p-3 font-mono font-semibold text-slate-700 dark:text-slate-300">{s.rollNumber}</td>
                          <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{s.name}</td>
                          <td className="p-3 text-center">
                            <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                              PRESENT
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Absent & Unmarked Students sub-table */}
            <div className="glass-panel overflow-hidden print:shadow-none print:border-slate-300">
              <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-rose-50/20 dark:bg-rose-950/10 flex justify-between items-center">
                <h3 className="font-display font-bold text-rose-700 dark:text-rose-450 text-xs uppercase tracking-wider flex items-center gap-2">
                  <UserX className="w-4.5 h-4.5" />
                  <span>Absent / Unmarked ({reportData.absentStudents.length})</span>
                </h3>
              </div>

              {reportData.absentStudents.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 font-semibold">No students logged absent</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200/40 dark:border-slate-800/40 font-bold text-slate-400 dark:text-slate-400">
                        <th className="p-3">Roll</th>
                        <th className="p-3">Name</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.absentStudents.map((s) => (
                        <tr key={s._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                          <td className="p-3 font-mono font-semibold text-slate-700 dark:text-slate-300">{s.rollNumber}</td>
                          <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{s.name}</td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px]
                              ${s.status === 'Absent' 
                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' 
                                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}
                            `}>
                              {s.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!reportData && !loading && (
        <div className="glass-panel p-16 text-center print:hidden">
          <FilePieChart className="w-14 h-14 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="mt-4 font-display font-bold text-slate-700 dark:text-slate-200">
            No Report Selected
          </h3>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            Choose a date, class, and section from the parameters panel above and click "Generate Analytics" to view reports.
          </p>
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;
