const User = require('../models/User');
const Patient = require('../models/Patient');
const generateToken = require('../utils/generateToken');
const { ROLES } = require('../config/constants');

// @desc   Register a new patient (self-registration)
// @route  POST /api/auth/register
// @access Public
const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, dateOfBirth, gender, phone, address, bloodGroup } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists.');
    }

    // Create User with patient role
    const user = await User.create({ email, password, role: ROLES.PATIENT });

    // Create linked Patient profile
    const patient = await Patient.create({
      user: user._id,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      phone,
      address,
      bloodGroup: bloodGroup || 'unknown',
    });

    res.status(201).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      patientId: patient.patientId,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Login user (all roles)
// @route  POST /api/auth/login
// @access Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password.');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('This account has been deactivated. Contact the administrator.');
    }

    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get current logged-in user profile
// @route  GET /api/auth/me
// @access Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ _id: user._id, email: user.email, role: user.role });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
