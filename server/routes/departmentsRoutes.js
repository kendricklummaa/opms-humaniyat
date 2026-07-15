const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getDepartments, createDepartment } = require('../controllers/departmentController');

router.get('/',   protect, getDepartments);
router.post('/',  protect, requireRole('admin'), createDepartment);

module.exports = router;
