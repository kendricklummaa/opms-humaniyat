const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { APPOINTMENT_STATUS, ROLES } = require('../config/constants');

// Allowed time slots
const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30',
  '11:00','11:30','12:00','12:30','13:00','13:30',
  '14:00','14:30','15:00','15:30','16:00','16:30',
];

// @desc  Book an appointment
// @route POST /api/appointments
// @access Private (patient, admin)
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, departmentId, date, time, reasonForVisit } = req.body;

    // Validate time slot
    if (!TIME_SLOTS.includes(time)) {
      res.status(400);
      throw new Error('Invalid time slot selected.');
    }

    // Prevent past dates
    if (new Date(date) < new Date(new Date().toDateString())) {
      res.status(400);
      throw new Error('Appointment date cannot be in the past.');
    }

    // Get patient — patients book for themselves; admin supplies patientId
    let patientDoc;
    if (req.user.role === ROLES.PATIENT) {
      patientDoc = await Patient.findOne({ user: req.user._id });
      if (!patientDoc) {
        res.status(404);
        throw new Error('Patient profile not found. Please complete registration.');
      }
    } else {
      // admin booking on behalf of a patient
      const { patientId } = req.body;
      if (!patientId) {
        res.status(400);
        throw new Error('patientId is required when booking on behalf of a patient.');
      }
      patientDoc = await Patient.findById(patientId);
      if (!patientDoc) {
        res.status(404);
        throw new Error('Patient not found.');
      }
    }

    // Check doctor availability flag
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found.');
    }
    if (!doctor.isAvailable) {
      res.status(400);
      throw new Error('This doctor is currently marked as unavailable.');
    }

    // Conflict check — same doctor, date, time
    const conflict = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      status: { $nin: [APPOINTMENT_STATUS.CANCELLED] },
    });
    if (conflict) {
      res.status(409);
      throw new Error('This time slot is already booked for the selected doctor. Please choose another time.');
    }

    const appointment = await Appointment.create({
      patient: patientDoc._id,
      doctor: doctorId,
      department: departmentId,
      date,
      time,
      reasonForVisit,
      status: APPOINTMENT_STATUS.PENDING,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor', 'firstName lastName specialisation')
      .populate('department', 'name')
      .lean();

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc  Get appointments (filtered by role)
// @route GET /api/appointments?date=&doctorId=&patientId=&status=
// @access Private
const getAppointments = async (req, res, next) => {
  try {
    const filter = {};
    const { date, status } = req.query;

    if (req.user.role === ROLES.PATIENT) {
      const patientDoc = await Patient.findOne({ user: req.user._id });
      if (patientDoc) filter.patient = patientDoc._id;
    } else if (req.user.role === ROLES.DOCTOR) {
      const doctorDoc = await Doctor.findOne({ user: req.user._id });
      if (doctorDoc) filter.doctor = doctorDoc._id;
    } else {
      // Admin/nurse/cashier can filter freely
      if (req.query.doctorId) filter.doctor = req.query.doctorId;
      if (req.query.patientId) filter.patient = req.query.patientId;
    }

    if (date) filter.date = date;
    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate('patient', 'firstName lastName patientId phone')
      .populate('doctor', 'firstName lastName specialisation')
      .populate('department', 'name')
      .sort({ date: 1, time: 1 })
      .lean();

    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// @desc  Get single appointment
// @route GET /api/appointments/:id
// @access Private
const getAppointment = async (req, res, next) => {
  try {
    const appt = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId phone gender dateOfBirth bloodGroup')
      .populate('doctor', 'firstName lastName specialisation department')
      .populate('department', 'name')
      .lean();
    if (!appt) {
      res.status(404);
      throw new Error('Appointment not found.');
    }
    res.json(appt);
  } catch (error) {
    next(error);
  }
};

// @desc  Update appointment status
// @route PATCH /api/appointments/:id/status
// @access Private (role-based transitions)
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appt = await Appointment.findById(req.params.id);
    if (!appt) {
      res.status(404);
      throw new Error('Appointment not found.');
    }

    // Role-based transition rules
    const role = req.user.role;
    const allowed = {
      admin: [APPOINTMENT_STATUS.CONFIRMED, APPOINTMENT_STATUS.CANCELLED],
      doctor: [APPOINTMENT_STATUS.COMPLETED],
      patient: [APPOINTMENT_STATUS.CANCELLED],
      nurse: [],
      cashier: [],
    };

    if (!allowed[role]?.includes(status)) {
      res.status(403);
      throw new Error(`Your role cannot set status to '${status}'.`);
    }

    appt.status = status;
    if (req.body.notes) appt.notes = req.body.notes;
    await appt.save();

    res.json({ _id: appt._id, status: appt.status, message: `Appointment ${status}.` });
  } catch (error) {
    next(error);
  }
};

// @desc  Get available time slots for a doctor on a date
// @route GET /api/appointments/slots?doctorId=&date=
// @access Private
const getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date are required.' });
    }

    const booked = await Appointment.find({
      doctor: doctorId,
      date,
      status: { $nin: [APPOINTMENT_STATUS.CANCELLED] },
    }).select('time').lean();

    const bookedTimes = booked.map(a => a.time);
    const available = TIME_SLOTS.filter(t => !bookedTimes.includes(t));

    res.json({ date, doctorId, available, booked: bookedTimes });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAppointment, getAppointments, getAppointment, updateStatus, getAvailableSlots };
