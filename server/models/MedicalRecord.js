const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  drug: { type: String, required: true, trim: true },
  dosage: { type: String, required: true, trim: true },
  frequency: { type: String, required: true, trim: true },
  duration: { type: String, required: true, trim: true },
  notes: { type: String, trim: true },
});

const vitalsSchema = new mongoose.Schema({
  weight: { type: String, trim: true },       // e.g. "72kg"
  height: { type: String, trim: true },       // e.g. "175cm"
  bloodPressure: { type: String, trim: true }, // e.g. "120/80"
  temperature: { type: String, trim: true },   // e.g. "37.2°C"
  pulse: { type: String, trim: true },         // e.g. "78bpm"
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recordedAt: { type: Date, default: Date.now },
});

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    vitals: vitalsSchema,
    diagnosis: { type: String, trim: true },
    consultationNotes: { type: String, trim: true },
    prescriptions: [prescriptionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);

// ── Lab Tests (additive — Phase 4 feature) ────────────────────────────────────
const labTestSchema = new mongoose.Schema({
  testName:     { type: String, required: true, trim: true },
  requestedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestDate:  { type: Date, default: Date.now },
  status:       { type: String, enum: ['pending', 'completed'], default: 'pending' },
  result:       { type: String, trim: true },
  notes:        { type: String, trim: true },
  completedDate:{ type: Date },
  completedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

medicalRecordSchema.add({ labTests: { type: [labTestSchema], default: [] } });
