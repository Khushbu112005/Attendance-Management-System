import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import User from '../models/User.js';

// Helper to normalize date to UTC midnight
const getNormalizedDate = (dateString) => {
  const date = new Date(dateString);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

// @desc    Check and Mark attendance for students
// @route   POST /api/attendance/mark
// @access  Private (Admin & Teacher)
export const markAttendance = async (req, res) => {
  try {
    const { date, class: studentClass, section, records } = req.body;

    if (!date || !studentClass || !section || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Missing required attendance fields' });
    }

    const attendanceDate = getNormalizedDate(date);

    // 1. Get all student IDs for this class and section
    const studentsInClass = await Student.find({ class: studentClass, section });
    const studentIds = studentsInClass.map((s) => s._id);

    if (studentIds.length === 0) {
      return res.status(400).json({ message: 'No students found in the selected class and section' });
    }

    // 2. Check if attendance already exists for any student in this class on this date
    const existingAttendance = await Attendance.findOne({
      studentId: { $in: studentIds },
      date: attendanceDate,
    });

    if (existingAttendance) {
      return res.status(400).json({
        alreadyExists: true,
        message: 'Attendance has already been marked for this date. Please use the Edit Attendance tab to make modifications.',
      });
    }

    // 3. Prepare records for insert
    const attendanceRecords = records
      .filter((rec) => studentIds.some((id) => id.toString() === rec.studentId))
      .map((rec) => ({
        studentId: rec.studentId,
        date: attendanceDate,
        status: rec.status,
      }));

    if (attendanceRecords.length === 0) {
      return res.status(400).json({ message: 'No valid student attendance records provided' });
    }

    await Attendance.insertMany(attendanceRecords);

    return res.status(201).json({ message: 'Attendance saved successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error saving attendance' });
  }
};

// @desc    Get attendance status for a class/section/date
// @route   GET /api/attendance
// @access  Private (Admin & Teacher)
export const getAttendance = async (req, res) => {
  try {
    const { date, class: studentClass, section } = req.query;

    if (!date || !studentClass || !section) {
      return res.status(400).json({ message: 'Please provide date, class, and section' });
    }

    const attendanceDate = getNormalizedDate(date);

    // Get all students in the class/section
    const students = await Student.find({ class: studentClass, section }).sort({ name: 1 });

    if (students.length === 0) {
      return res.json({ students: [], alreadyMarked: false });
    }

    const studentIds = students.map((s) => s._id);

    // Fetch existing attendance records
    const attendanceRecords = await Attendance.find({
      studentId: { $in: studentIds },
      date: attendanceDate,
    });

    const alreadyMarked = attendanceRecords.length > 0;

    // Merge student information with status
    const mergedStudents = students.map((student) => {
      const attRecord = attendanceRecords.find(
        (r) => r.studentId.toString() === student._id.toString()
      );
      return {
        _id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        studentId: student.studentId,
        class: student.class,
        section: student.section,
        status: attRecord ? attRecord.status : 'Present', // Default to Present if not marked yet
      };
    });

    return res.json({ students: mergedStudents, alreadyMarked });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error fetching attendance data' });
  }
};

// @desc    Update existing attendance records
// @route   PUT /api/attendance/edit
// @access  Private (Admin & Teacher)
export const updateAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!date || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Missing required editing fields' });
    }

    const attendanceDate = getNormalizedDate(date);

    // Update each record individually using upsert
    const promises = records.map((rec) =>
      Attendance.findOneAndUpdate(
        { studentId: rec.studentId, date: attendanceDate },
        { status: rec.status },
        { upsert: true, new: true }
      )
    );

    await Promise.all(promises);

    return res.json({ message: 'Attendance Updated Successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error updating attendance' });
  }
};

// @desc    Get date-wise report of attendance
// @route   GET /api/attendance/report
// @access  Private (Admin & Teacher)
export const getAttendanceReport = async (req, res) => {
  try {
    const { date, class: studentClass, section } = req.query;

    if (!date || !studentClass || !section) {
      return res.status(400).json({ message: 'Please provide date, class, and section' });
    }

    const attendanceDate = getNormalizedDate(date);

    // Get all students
    const students = await Student.find({ class: studentClass, section }).sort({ rollNumber: 1 });
    const studentIds = students.map((s) => s._id);

    // Get attendance records
    const attendanceRecords = await Attendance.find({
      studentId: { $in: studentIds },
      date: attendanceDate,
    });

    const presentStudents = [];
    const absentStudents = [];

    students.forEach((student) => {
      const attRecord = attendanceRecords.find(
        (r) => r.studentId.toString() === student._id.toString()
      );
      const status = attRecord ? attRecord.status : 'Not Marked';

      const studentData = {
        _id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        studentId: student.studentId,
        status,
      };

      if (status === 'Present') {
        presentStudents.push(studentData);
      } else {
        absentStudents.push(studentData);
      }
    });

    const totalStudents = students.length;
    const presentCount = presentStudents.length;
    const absentCount = totalStudents - presentCount; // Count unmarked as absent or display count of absent
    const realAbsentCount = absentStudents.filter(s => s.status === 'Absent').length;
    const unmarkedCount = totalStudents - presentCount - realAbsentCount;

    const attendancePercentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

    return res.json({
      presentStudents,
      absentStudents, // This will list both Absent and Unmarked
      summary: {
        totalStudents,
        presentCount,
        absentCount: absentCount, // All non-present (Absent + Unmarked)
        realAbsentCount,
        unmarkedCount,
        attendancePercentage,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error generating attendance report' });
  }
};

// @desc    Get dashboard stats and trend analytics
// @route   GET /api/attendance/dashboard/stats
// @access  Private (Admin & Teacher)
export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await User.countDocuments({ role: 'Teacher' });

    // Normalize today's date
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Today's attendance counts
    const presentToday = await Attendance.countDocuments({ date: today, status: 'Present' });
    const absentToday = await Attendance.countDocuments({ date: today, status: 'Absent' });
    const markedTodayCount = presentToday + absentToday;

    const attendancePercentage =
      markedTodayCount > 0 ? Math.round((presentToday / markedTodayCount) * 100) : 0;

    // Recent Activity: Last 5 attendance markings
    const recentAttendanceRaw = await Attendance.find()
      .populate('studentId', 'name class section')
      .sort({ updatedAt: -1 })
      .limit(20);

    // Group recent attendance to make it look like runs
    const recentActivities = [];
    const visitedRuns = new Set();

    for (const item of recentAttendanceRaw) {
      if (item.studentId) {
        const key = `${item.date.toISOString().split('T')[0]}_${item.studentId.class}_${item.studentId.section}`;
        if (!visitedRuns.has(key)) {
          visitedRuns.add(key);
          recentActivities.push({
            date: item.date,
            class: item.studentId.class,
            section: item.studentId.section,
            markedBy: 'Staff', // Mock/Placeholder or we could expand database
            updatedAt: item.updatedAt,
          });
        }
      }
      if (recentActivities.length >= 5) break;
    }

    // Newly registered teachers
    const newlyRegisteredTeachers = await User.find({ role: 'Teacher' })
      .select('name email status createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Calculate Last 7 Days Attendance Trends for charts
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setUTCHours(0, 0, 0, 0);

      const present = await Attendance.countDocuments({ date: d, status: 'Present' });
      const absent = await Attendance.countDocuments({ date: d, status: 'Absent' });
      const total = present + absent;
      const rate = total > 0 ? Math.round((present / total) * 100) : null; // return null or 0 if no data

      // Format date label (e.g. "Jun 09")
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendData.push({
        dateLabel: label,
        percentage: rate || 0, // Fallback to 0 if not marked to draw graph nicely
        present,
        absent,
        marked: total > 0,
      });
    }

    return res.json({
      stats: {
        totalStudents,
        totalTeachers,
        presentToday,
        absentToday,
        attendancePercentage,
      },
      recentActivities,
      newlyRegisteredTeachers,
      trends: trendData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error generating dashboard data' });
  }
};
