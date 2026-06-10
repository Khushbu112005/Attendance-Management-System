import User from '../models/User.js';

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin Only)
export const getTeachers = async (req, res) => {
  try {
    // Return all users with role 'Teacher'
    const teachers = await User.find({ role: 'Teacher' }).select('-password').sort({ createdAt: -1 });
    return res.json(teachers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error retrieving teachers' });
  }
};

// @desc    Update teacher profile or status
// @route   PUT /api/teachers/:id
// @access  Private (Admin Only)
export const updateTeacher = async (req, res) => {
  try {
    const { name, email, status } = req.body;

    const teacher = await User.findOne({ _id: req.params.id, role: 'Teacher' });

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    // Check email uniqueness if email is changed
    if (email && email !== teacher.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
      teacher.email = email;
    }

    if (name) teacher.name = name;
    if (status) teacher.status = status;

    const updatedTeacher = await teacher.save();
    return res.json({
      _id: updatedTeacher._id,
      name: updatedTeacher.name,
      email: updatedTeacher.email,
      role: updatedTeacher.role,
      status: updatedTeacher.status,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error updating teacher' });
  }
};

// @desc    Create a new teacher account
// @route   POST /api/teachers
// @access  Private (Admin Only)
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields (name, email, password) are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // Create teacher
    const teacher = await User.create({
      name,
      email,
      password,
      role: 'Teacher',
      status: 'Active',
    });

    return res.status(201).json({
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: teacher.role,
      status: teacher.status,
      message: 'Teacher account created successfully',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error creating teacher' });
  }
};

// @desc    Delete teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin Only)
export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: 'Teacher' });

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    return res.json({ message: 'Teacher account deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error deleting teacher' });
  }
};
