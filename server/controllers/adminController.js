const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const { ROLES } = require('../config/constants');

// @desc  Get all staff users (non-patient)
// @route GET /api/admin/users
// @access Private (admin)
const getUsers = async (req, res, next) => {
  try {
    const filter = { role: { $ne: ROLES.PATIENT } };
    if (req.query.role) filter.role = req.query.role;

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (error) { next(error); }
};

// @desc  Create a staff account (doctor, nurse, cashier, admin)
// @route POST /api/admin/users
// @access Private (admin)
const createStaff = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, specialisation, qualification, departmentId, phone } = req.body;

    if (role === ROLES.PATIENT) { res.status(400); throw new Error('Use /api/auth/register for patient accounts.'); }
    if (!Object.values(ROLES).includes(role)) { res.status(400); throw new Error('Invalid role.'); }

    const exists = await User.findOne({ email });
    if (exists) { res.status(400); throw new Error('An account with this email already exists.'); }

    const user = await User.create({ email, password, role });

    // If creating a doctor, also create Doctor profile
    if (role === ROLES.DOCTOR) {
      if (!firstName || !lastName || !specialisation) {
        await User.findByIdAndDelete(user._id);
        res.status(400); throw new Error('firstName, lastName, and specialisation are required for doctor accounts.');
      }
      await Doctor.create({
        user: user._id, firstName, lastName,
        specialisation, qualification, phone,
        department: departmentId || null,
        isAvailable: true,
      });
    }

    res.status(201).json({ _id: user._id, email: user.email, role: user.role });
  } catch (error) { next(error); }
};

// @desc  Toggle a user's active status (deactivate / reactivate)
// @route PATCH /api/admin/users/:id/status
// @access Private (admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { res.status(404); throw new Error('User not found.'); }
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400); throw new Error('You cannot deactivate your own account.');
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ _id: user._id, isActive: user.isActive, message: `User ${user.isActive ? 'activated' : 'deactivated'}.` });
  } catch (error) { next(error); }
};

// @desc  Get all departments
// @route GET /api/admin/departments
// @access Private (admin)
const getDepartments = async (req, res, next) => {
  try {
    const depts = await Department.find().sort('name').lean();
    res.json(depts);
  } catch (error) { next(error); }
};

// @desc  Create department
// @route POST /api/admin/departments
// @access Private (admin)
const createDepartment = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) { res.status(400); throw new Error('Department name is required.'); }
    const dept = await Department.create({ name, description });
    res.status(201).json(dept);
  } catch (error) { next(error); }
};

// @desc  Delete department
// @route DELETE /api/admin/departments/:id
// @access Private (admin)
const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) { res.status(404); throw new Error('Department not found.'); }
    res.json({ message: 'Department deleted.' });
  } catch (error) { next(error); }
};

module.exports = { getUsers, createStaff, toggleUserStatus, getDepartments, createDepartment, deleteDepartment };
