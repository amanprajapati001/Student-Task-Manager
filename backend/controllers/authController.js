import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { seedStarterDataForUser, ensureDemoStudentExists } from '../utils/seedStudentData.js';

const generateToken = (id, rememberMe = false) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_change_in_production';
  const expiresIn = rememberMe ? '30d' : process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id }, secret, { expiresIn });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

// @desc    Register a new student user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    if (!process.env.NODE_TEST_CONTEXT) {
      await seedStarterDataForUser(user._id);
    }

    const token = generateToken(user._id, false);
    res.status(201).json({
      message: 'Account created successfully',
      user: formatUserResponse(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user and get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const token = generateToken(user._id, Boolean(rememberMe));
    res.status(200).json({
      message: 'Logged in successfully',
      user: formatUserResponse(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  res.status(200).json({
    user: formatUserResponse(req.user),
  });
};

// @desc    One-click demo student login for viva/presentation
// @route   POST /api/auth/demo
// @access  Public
export const demoLogin = async (req, res, next) => {
  try {
    const demoUser = await ensureDemoStudentExists();
    const token = generateToken(demoUser._id, true);
    res.status(200).json({
      message: 'Logged in as Demo Student',
      user: formatUserResponse(demoUser),
      token,
    });
  } catch (error) {
    next(error);
  }
};
