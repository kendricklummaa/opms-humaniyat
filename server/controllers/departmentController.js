const Department = require('../models/Department');

// @desc  Get all departments
// @route GET /api/departments
// @access Private
const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort('name').lean();
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

// @desc  Create department
// @route POST /api/departments
// @access Private (admin)
const createDepartment = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const dept = await Department.create({ name, description });
    res.status(201).json(dept);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDepartments, createDepartment };
