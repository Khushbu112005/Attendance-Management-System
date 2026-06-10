import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new teacher
// @route   POST /api/auth/signup
// @access  Public
export const registerTeacher = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    // Password strength check (at least 6 characters, one letter, one number)
    const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;
    if (!strongPasswordRegex.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters and contain both letters and numbers',
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create teacher (auto role: Teacher, status: Active)
    const user = await User.create({
      name,
      email,
      password,
      role: 'Teacher',
      status: 'Active',
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        message: 'Registration successful! You can now log in.',
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact the administrator.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

export const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.warn('WARNING: ADMIN_EMAIL or ADMIN_PASSWORD not specified in environment variables.');
      if (process.env.NODE_ENV === 'production') {
        console.error('CRITICAL ERROR: Predefined Admin seeding requires ADMIN_EMAIL and ADMIN_PASSWORD in production environment!');
        return;
      }
    }

    const email = adminEmail || 'admin@school.com';
    const password = adminPassword || 'Admin@123';

    const adminExists = await User.findOne({ email });

    if (!adminExists) {
      await User.create({
        name: 'School Admin',
        email,
        password,
        role: 'Admin',
        status: 'Active',
      });
      console.log(`Predefined Admin account (${email}) seeded successfully.`);
    }
  } catch (error) {
    console.error('Error seeding admin account:', error.message);
  }
};
