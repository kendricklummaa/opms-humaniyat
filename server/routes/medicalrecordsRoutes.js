const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  recordVitals, saveConsultation,
  getByAppointment, getPatientHistory, getMyRecords,
} = require('../controllers/medicalRecordController');

router.get('/me',                           protect, requireRole('patient'), getMyRecords);
router.get('/patient/:patientId',           protect, requireRole('doctor','nurse','admin'), getPatientHistory);
router.get('/appointment/:appointmentId',   protect, requireRole('doctor','nurse','admin'), getByAppointment);
router.post('/vitals',                      protect, requireRole('nurse'), recordVitals);
router.post('/',                            protect, requireRole('doctor'), saveConsultation);

module.exports = router;
