const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  requestTests, updateTestResult,
  getPendingTests, getPatientLabTests, getMyLabResults,
} = require('../controllers/labTestController');

// Patient: view own completed results
router.get('/me',                    protect, requireRole('patient'),        getMyLabResults);

// Admin: view all pending tests across all patients
router.get('/pending',               protect, requireRole('admin'),          getPendingTests);

// Doctor/Admin: view all tests for a specific patient
router.get('/patient/:patientId',    protect, requireRole('doctor','admin'), getPatientLabTests);

// Doctor: request lab tests (attached to a medical record via appointmentId)
router.post('/request',              protect, requireRole('doctor'),         requestTests);

// Admin: enter result + mark completed
router.patch('/:recordId/tests/:testId', protect, requireRole('admin'),     updateTestResult);

module.exports = router;
