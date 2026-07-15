const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getBills, getBill, getBillByAppointment, processPayment, getMyBills } = require('../controllers/billController');

router.get('/me',                         protect, requireRole('patient'), getMyBills);
router.get('/appointment/:appointmentId', protect, requireRole('cashier','admin','doctor'), getBillByAppointment);
router.get('/',                           protect, requireRole('cashier','admin'), getBills);
router.get('/:id',                        protect, getBill);
router.post('/:id/pay',                   protect, requireRole('cashier'), processPayment);

module.exports = router;
