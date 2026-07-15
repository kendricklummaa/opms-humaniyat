const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Bill = require('../models/Bill');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const { APPOINTMENT_STATUS, BILL_STATUS } = require('../config/constants');

// Helper: build a date range filter
const dateFilter = (from, to) => {
  const f = {};
  if (from) f.$gte = new Date(from);
  if (to)   f.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));
  return Object.keys(f).length ? f : undefined;
};

// @desc  Summary stats — visits, revenue, new patients, by department
// @route GET /api/reports/summary?from=&to=
// @access Private (admin)
const getSummary = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const createdFilter = dateFilter(from, to);
    const matchCreated  = createdFilter ? { createdAt: createdFilter } : {};

    const [
      totalPatients,
      newPatients,
      totalAppointments,
      completedAppointments,
      cancelledAppointments,
      totalBills,
      paidBills,
      departments,
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments(matchCreated),
      Appointment.countDocuments(matchCreated),
      Appointment.countDocuments({ ...matchCreated, status: APPOINTMENT_STATUS.COMPLETED }),
      Appointment.countDocuments({ ...matchCreated, status: APPOINTMENT_STATUS.CANCELLED }),
      Bill.countDocuments(matchCreated),
      Bill.countDocuments({ ...matchCreated, status: BILL_STATUS.PAID }),
      Department.find().select('name').lean(),
    ]);

    // Revenue: sum of all bill totals that are paid
    const revQuery = { status: BILL_STATUS.PAID };
    if (createdFilter) revQuery.createdAt = createdFilter;
    const revenueAgg = await Bill.aggregate([
      { $match: revQuery },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    // Appointments per department
    const apptByDept = await Appointment.aggregate([
      { $match: matchCreated },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmpty: true } },
      { $project: { name: { $ifNull: ['$dept.name', 'Unknown'] }, count: 1, _id: 0 } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      period: { from: from || 'all time', to: to || 'now' },
      patients: { total: totalPatients, new: newPatients },
      appointments: {
        total: totalAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        completionRate: totalAppointments
          ? Math.round((completedAppointments / totalAppointments) * 100) : 0,
      },
      billing: {
        totalBills, paidBills, unpaidBills: totalBills - paidBills,
        totalRevenue,
        collectionRate: totalBills
          ? Math.round((paidBills / totalBills) * 100) : 0,
      },
      appointmentsByDepartment: apptByDept,
    });
  } catch (error) { next(error); }
};

// @desc  Visit report — daily breakdown
// @route GET /api/reports/visits?from=&to=
// @access Private (admin)
const getVisitReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const createdFilter = dateFilter(from, to);
    const matchStage = createdFilter ? { $match: { createdAt: createdFilter } } : { $match: {} };

    const dailyVisits = await Appointment.aggregate([
      matchStage,
      {
        $group: {
          _id: '$date',
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          pending:   { $sum: { $cond: [{ $eq: ['$status', 'pending']   }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', total: 1, completed: 1, cancelled: 1, pending: 1, _id: 0 } },
    ]);

    res.json(dailyVisits);
  } catch (error) { next(error); }
};

// @desc  Revenue report — daily breakdown
// @route GET /api/reports/revenue?from=&to=
// @access Private (admin)
const getRevenueReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const createdFilter = dateFilter(from, to);
    const matchStage = createdFilter
      ? { $match: { status: BILL_STATUS.PAID, createdAt: createdFilter } }
      : { $match: { status: BILL_STATUS.PAID } };

    const dailyRevenue = await Bill.aggregate([
      matchStage,
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          bills: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', revenue: 1, bills: 1, _id: 0 } },
    ]);

    // Payment method breakdown
    const methodBreakdown = await Bill.aggregate([
      matchStage,
      { $unwind: '$payments' },
      { $group: { _id: '$payments.method', total: { $sum: '$payments.amountPaid' }, count: { $sum: 1 } } },
      { $project: { method: '$_id', total: 1, count: 1, _id: 0 } },
    ]);

    res.json({ dailyRevenue, methodBreakdown });
  } catch (error) { next(error); }
};

module.exports = { getSummary, getVisitReport, getRevenueReport };
