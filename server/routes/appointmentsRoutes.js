const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  createAppointment, getAppointments, getAppointment,
  updateStatus, getAvailableSlots,
} = require('../controllers/appointmentController');

router.get('/slots',    protect, getAvailableSlots);
router.get('/',         protect, getAppointments);
router.get('/:id',      protect, getAppointment);
router.post('/',        protect, requireRole('patient','admin'), createAppointment);
router.patch('/:id/status', protect, updateStatus);

module.exports = router;
