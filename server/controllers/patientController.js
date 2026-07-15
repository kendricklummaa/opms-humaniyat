const Patient = require('../models/Patient');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

// @desc  Search patients (by name, phone, or patientId)
// @route GET /api/patients?q=
// @access Private (all clinical staff + admin)
const searchPatients = async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const regex = new RegExp(q, 'i');
    const patients = await Patient.find({
      $or: [
        { firstName: regex },
        { lastName: regex },
        { phone: regex },
        { patientId: regex },
      ],
    })
      .populate('user', 'email isActive')
      .limit(20)
      .lean();
    res.json(patients);
  } catch (error) {
    next(error);
  }
};

// @desc  Get all patients (paginated)
// @route GET /api/patients/all?page=1&limit=20
// @access Private (admin)
const getAllPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [patients, total] = await Promise.all([
      Patient.find().populate('user', 'email isActive').skip(skip).limit(limit).lean(),
      Patient.countDocuments(),
    ]);

    res.json({ patients, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single patient by id
// @route GET /api/patients/:id
// @access Private
const getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('user', 'email isActive')
      .lean();
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found.');
    }
    res.json(patient);
  } catch (error) {
    next(error);
  }
};

// @desc  Get logged-in patient's own profile
// @route GET /api/patients/me
// @access Private (patient only)
const getMyProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id })
      .populate('user', 'email')
      .lean();
    if (!patient) {
      res.status(404);
      throw new Error('Patient profile not found.');
    }
    res.json(patient);
  } catch (error) {
    next(error);
  }
};

// @desc  Admin creates a patient (walk-in registration)
// @route POST /api/patients
// @access Private (admin)
const createPatient = async (req, res, next) => {
  try {
    const {
      email, password, firstName, lastName,
      dateOfBirth, gender, phone, address, bloodGroup,
      nextOfKin,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists.');
    }

    const user = await User.create({ email, password, role: ROLES.PATIENT });
    const patient = await Patient.create({
      user: user._id,
      firstName, lastName, dateOfBirth, gender,
      phone, address, bloodGroup: bloodGroup || 'unknown',
      nextOfKin,
    });

    const result = await Patient.findById(patient._id).populate('user', 'email').lean();
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc  Update patient profile
// @route PUT /api/patients/:id
// @access Private (admin or the patient themselves)
const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found.');
    }

    // Patients can only edit their own profile
    if (req.user.role === ROLES.PATIENT &&
        patient.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You can only update your own profile.');
    }

    const allowed = ['firstName','lastName','phone','address','bloodGroup','nextOfKin'];
    allowed.forEach(field => {
      if (req.body[field] !== undefined) patient[field] = req.body[field];
    });

    await patient.save();
    res.json(patient);
  } catch (error) {
    next(error);
  }
};

module.exports = { searchPatients, getAllPatients, getPatient, getMyProfile, createPatient, updatePatient };
