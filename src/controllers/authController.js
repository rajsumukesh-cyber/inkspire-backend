const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const DataStore = require('../models/dataStore');
const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_SALT_ROUNDS } = require('../config/constants');

/**
 * Generate signed JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Sanitize user object (omit password hash)
 */
const sanitizeUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

/**
 * POST /api/auth/register
 * User Registration Controller
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, username, bio, avatar, role } = req.body;

    // 1. Validation: Required fields
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Full Name is required.'
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Email address is required.'
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Please provide a valid email address.'
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Password must be at least 6 characters long.'
      });
    }

    // 2. Check for existing user
    const existingUser = DataStore.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please log in.'
      });
    }

    // 3. Hash password
    const passwordHash = bcrypt.hashSync(password, BCRYPT_SALT_ROUNDS);

    // 4. Create user
    const newUser = DataStore.createUser({
      name: name.trim(),
      email: email.trim(),
      passwordHash,
      username: username || name.trim().toLowerCase().replace(/\s+/g, '_'),
      bio: bio || 'New member of the InkSpire blogging community.',
      avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      role: role || 'Content Creator'
    });

    // 5. Generate JWT token
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully!',
      token,
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * User Login Controller
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Please provide both email and password.'
      });
    }

    // 2. Lookup user
    const user = DataStore.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: No account found with this email.'
      });
    }

    // 3. Verify password
    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: Incorrect password entered.'
      });
    }

    // 4. Generate JWT
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = DataStore.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user)
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/demo-users
 * List available demo accounts for testing
 */
const getDemoAccounts = async (req, res, next) => {
  try {
    const users = DataStore.getUsers().slice(0, 3);
    const demoAccounts = users.map(u => ({
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      samplePassword: 'Password123!'
    }));

    return res.status(200).json({
      success: true,
      demoAccounts
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
  getDemoAccounts
};
