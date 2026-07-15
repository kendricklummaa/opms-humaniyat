const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getDoctors, getDoctor, toggleAvailability, getMyProfile } = require('../controllers/doctorController');

router.get('/me',                  protect, requireRole('doctor'), getMyProfile);
router.get('/',                    protect, getDoctors);
router.get('/:id',                 protect, getDoctor);
router.patch('/availability',      protect, requireRole('doctor'), toggleAvailability);

module.exports = router;
