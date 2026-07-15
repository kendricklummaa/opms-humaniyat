const MedicalRecord = require('../models/MedicalRecord');
const Appointment = require('../models/Appointment');
const Bill = require('../models/Bill');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { APPOINTMENT_STATUS, BILL_STATUS } = require('../config/constants');

const CONSULTATION_FEE = 2000; // ₦2,000 base consultation fee

// @desc  Nurse records vitals for an appointment
// @route POST /api/medical-records/vitals
// @access Private (nurse)
const recordVitals = async (req, res, next) => {
  try {
    const { appointmentId, weight, height, bloodPressure, temperature, pulse } = req.body;

    const appt = await Appointment.findById(appointmentId);
    if (!appt) { res.status(404); throw new Error('Appointment not found.'); }
    if (appt.status !== APPOINTMENT_STATUS.CONFIRMED) {
      res.status(400);
      throw new Error('Vitals can only be recorded for confirmed appointments.');
    }

    // Upsert — create record if it doesn't exist, update vitals if it does
    let record = await MedicalRecord.findOne({ appointment: appointmentId });
    if (!record) {
      const patientDoc = await Patient.findById(appt.patient);
      const doctorDoc  = await Doctor.findById(appt.doctor);
      if (!patientDoc || !doctorDoc) { res.status(404); throw new Error('Patient or Doctor not found.'); }

      record = await MedicalRecord.create({
        patient:     appt.patient,
        doctor:      appt.doctor,
        appointment: appointmentId,
        vitals: { weight, height, bloodPressure, temperature, pulse, recordedBy: req.user._id },
      });
    } else {
      record.vitals = { weight, height, bloodPressure, temperature, pulse, recordedBy: req.user._id };
      await record.save();
    }

    res.status(201).json({ message: 'Vitals recorded successfully.', record });
  } catch (error) { next(error); }
};

// @desc  Doctor saves consultation notes + prescriptions; auto-generates bill
// @route POST /api/medical-records
// @access Private (doctor)
const saveConsultation = async (req, res, next) => {
  try {
    const { appointmentId, diagnosis, consultationNotes, prescriptions = [] } = req.body;

    const appt = await Appointment.findById(appointmentId);
    if (!appt) { res.status(404); throw new Error('Appointment not found.'); }

    // Confirm the doctor owns this appointment
    const doctorDoc = await Doctor.findOne({ user: req.user._id });
    if (!doctorDoc || appt.doctor.toString() !== doctorDoc._id.toString()) {
      res.status(403); throw new Error('You are not assigned to this appointment.');
    }

    // Upsert record
    let record = await MedicalRecord.findOne({ appointment: appointmentId });
    if (!record) {
      record = await MedicalRecord.create({
        patient: appt.patient, doctor: appt.doctor, appointment: appointmentId,
        diagnosis, consultationNotes, prescriptions,
      });
    } else {
      record.diagnosis = diagnosis;
      record.consultationNotes = consultationNotes;
      record.prescriptions = prescriptions;
      await record.save();
    }

    // Mark appointment as completed
    appt.status = APPOINTMENT_STATUS.COMPLETED;
    await appt.save();

    // Auto-generate bill (skip if one already exists)
    let bill = await Bill.findOne({ appointment: appointmentId });
    if (!bill) {
      const items = [{ service: 'Consultation Fee', amount: CONSULTATION_FEE }];
      // Add an item per prescription (dispensing fee)
      prescriptions.forEach(p => {
        items.push({ service: `Prescription: ${p.drug}`, amount: 500 });
      });
      const total = items.reduce((sum, i) => sum + i.amount, 0);
      bill = await Bill.create({
        patient: appt.patient, appointment: appointmentId, items, total,
        status: BILL_STATUS.UNPAID,
      });
    }

    const populated = await MedicalRecord.findById(record._id)
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor', 'firstName lastName specialisation')
      .populate('appointment', 'date time department');

    res.status(201).json({ record: populated, bill, message: 'Consultation saved. Bill generated.' });
  } catch (error) { next(error); }
};

// @desc  Get a single medical record by appointment
// @route GET /api/medical-records/appointment/:appointmentId
// @access Private (doctor, nurse, admin — not patient)
const getByAppointment = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findOne({ appointment: req.params.appointmentId })
      .populate('patient', 'firstName lastName patientId dateOfBirth gender bloodGroup phone')
      .populate('doctor', 'firstName lastName specialisation')
      .populate('appointment', 'date time')
      .populate('vitals.recordedBy', 'email');
    if (!record) return res.json(null);
    res.json(record);
  } catch (error) { next(error); }
};

// @desc  Get all medical records for a patient
// @route GET /api/medical-records/patient/:patientId
// @access Private (doctor, admin, the patient themselves)
const getPatientHistory = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({ patient: req.params.patientId })
      .populate('doctor', 'firstName lastName specialisation')
      .populate('appointment', 'date time')
      .sort({ createdAt: -1 })
      .lean();
    res.json(records);
  } catch (error) { next(error); }
};

// @desc  Get logged-in patient's own records
// @route GET /api/medical-records/me
// @access Private (patient)
const getMyRecords = async (req, res, next) => {
  try {
    const patientDoc = await Patient.findOne({ user: req.user._id });
    if (!patientDoc) { res.status(404); throw new Error('Patient profile not found.'); }

    const records = await MedicalRecord.find({ patient: patientDoc._id })
      .populate('doctor', 'firstName lastName specialisation')
      .populate('appointment', 'date time')
      .sort({ createdAt: -1 })
      .lean();
    res.json(records);
  } catch (error) { next(error); }
};

module.exports = { recordVitals, saveConsultation, getByAppointment, getPatientHistory, getMyRecords };
