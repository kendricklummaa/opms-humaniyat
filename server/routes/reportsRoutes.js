const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getSummary, getVisitReport, getRevenueReport } = require('../controllers/reportController');

router.get('/summary', protect, requireRole('admin'), getSummary);
router.get('/visits',  protect, requireRole('admin'), getVisitReport);
router.get('/revenue', protect, requireRole('admin'), getRevenueReport);

module.exports = router;
