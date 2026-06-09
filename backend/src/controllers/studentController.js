import Student from '../models/Student.js';

// @desc    Get all students (with search, filter, sort, pagination)
// @route   GET /api/students
// @access  Private (Admin & Teacher)
export const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, class: studentClass, section, sortBy, sortOrder } = req.query;

    let query = {};

    // Search by name, roll number, or student ID
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by class
    if (studentClass) {
      query.class = studentClass;
    }

    // Filter by section
    if (section) {
      query.section = section;
    }

    // Sorting
    let sort = {};
    const field = sortBy || 'name';
    const order = sortOrder === 'desc' ? -1 : 1;
    sort[field] = order;

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    return res.json({
      students,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error retrieving students' });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private (Admin & Teacher)
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    return res.json(student);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error retrieving student details' });
  }
};

// @desc    Create a new student
// @route   POST /api/students
// @access  Private (Admin Only)
export const createStudent = async (req, res) => {
  try {
    const { name, rollNumber, studentId, class: studentClass, section } = req.body;

    if (!name || !rollNumber || !studentId || !studentClass || !section) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check rollNumber uniqueness
    const rollExists = await Student.findOne({ rollNumber });
    if (rollExists) {
      return res.status(400).json({ message: 'Roll number already exists' });
    }

    // Check studentId uniqueness
    const idExists = await Student.findOne({ studentId });
    if (idExists) {
      return res.status(400).json({ message: 'Student ID already exists' });
    }

    const student = await Student.create({
      name,
      rollNumber,
      studentId,
      class: studentClass,
      section,
    });

    return res.status(201).json(student);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error creating student' });
  }
};

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private (Admin Only)
export const updateStudent = async (req, res) => {
  try {
    const { name, rollNumber, studentId, class: studentClass, section } = req.body;

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check rollNumber uniqueness
    if (rollNumber && rollNumber !== student.rollNumber) {
      const rollExists = await Student.findOne({ rollNumber });
      if (rollExists) {
        return res.status(400).json({ message: 'Roll number already exists' });
      }
    }

    // Check studentId uniqueness
    if (studentId && studentId !== student.studentId) {
      const idExists = await Student.findOne({ studentId });
      if (idExists) {
        return res.status(400).json({ message: 'Student ID already exists' });
      }
    }

    student.name = name || student.name;
    student.rollNumber = rollNumber || student.rollNumber;
    student.studentId = studentId || student.studentId;
    student.class = studentClass || student.class;
    student.section = section || student.section;

    const updatedStudent = await student.save();
    return res.json(updatedStudent);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error updating student' });
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private (Admin Only)
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Remove associated attendance entries as well
    // Wait, to do it cleanly, we can import Attendance or do a deleteMany
    // We'll import Mongoose dynamic lookup or just call the model if needed, but it's simpler to import Attendance. Let's delete attendance too or let it cascade. We can run deleteMany on the model.
    // Importing it here or inside the file is fine. Let's do it dynamically to avoid circular dependencies.
    await mongoose.model('Attendance').deleteMany({ studentId: student._id });

    await student.deleteOne();
    return res.json({ message: 'Student and related attendance records deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error deleting student' });
  }
};

// Helper import to handle dynamic Attendance cleanup
import mongoose from 'mongoose';

// @desc    Get unique classes and sections
// @route   GET /api/students/meta/classes-sections
// @access  Private (Admin & Teacher)
export const getClassesAndSections = async (req, res) => {
  try {
    const classes = await Student.distinct('class');
    const sections = await Student.distinct('section');
    return res.json({ classes, sections });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error fetching class metadata' });
  }
};
