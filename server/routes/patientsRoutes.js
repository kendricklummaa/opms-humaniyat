const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  searchPatients, getAllPatients, getPatient,
  getMyProfile, createPatient, updatePatient,
} = require('../controllers/patientController');

router.get('/me',   protect, requireRole('patient'), getMyProfile);
router.get('/all',  protect, requireRole('admin'), getAllPatients);
router.get('/',     protect, searchPatients);
router.get('/:id',  protect, getPatient);
router.post('/',    protect, requireRole('admin'), createPatient);
router.put('/:id',  protect, requireRole('admin', 'patient'), updatePatient);

module.exports = router;
