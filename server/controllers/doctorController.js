const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

// @desc  Get all doctors (optionally filter by department)
// @route GET /api/doctors?department=<id>&available=true
// @access Private
const getDoctors = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.available === 'true') filter.isAvailable = true;

    const doctors = await Doctor.find(filter)
      .populate('department', 'name')
      .populate('user', 'email isActive')
      .lean();
    res.json(doctors);
  } catch (error) {
    next(error);
  }
};

// @desc  Get single doctor
// @route GET /api/doctors/:id
// @access Private
const getDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('department', 'name')
      .populate('user', 'email')
      .lean();
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found.');
    }
    res.json(doctor);
  } catch (error) {
    next(error);
  }
};

// @desc  Toggle doctor availability
// @route PATCH /api/doctors/:id/availability
// @access Private (the doctor themselves)
const toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor profile not found.');
    }
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    res.json({ isAvailable: doctor.isAvailable, message: `You are now marked as ${doctor.isAvailable ? 'available' : 'unavailable'}.` });
  } catch (error) {
    next(error);
  }
};

// @desc  Get logged-in doctor's own profile
// @route GET /api/doctors/me
// @access Private (doctor)
const getMyProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate('department', 'name')
      .lean();
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor profile not found.');
    }
    res.json(doctor);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, getDoctor, toggleAvailability, getMyProfile };
