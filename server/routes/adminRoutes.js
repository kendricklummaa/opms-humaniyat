const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
  getUsers, createStaff, toggleUserStatus,
  getDepartments, createDepartment, deleteDepartment,
} = require('../controllers/adminController');

router.get('/users',               protect, requireRole('admin'), getUsers);
router.post('/users',              protect, requireRole('admin'), createStaff);
router.patch('/users/:id/status',  protect, requireRole('admin'), toggleUserStatus);
router.get('/departments',         protect, requireRole('admin'), getDepartments);
router.post('/departments',        protect, requireRole('admin'), createDepartment);
router.delete('/departments/:id',  protect, requireRole('admin'), deleteDepartment);

module.exports = router;
