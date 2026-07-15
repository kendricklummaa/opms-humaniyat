const Bill = require('../models/Bill');
const Patient = require('../models/Patient');
const { BILL_STATUS, PAYMENT_METHODS } = require('../config/constants');

// @desc  Get all unpaid bills (cashier view)
// @route GET /api/bills?status=unpaid
// @access Private (cashier, admin)
const getBills = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.patientId) filter.patient = req.query.patientId;

    const bills = await Bill.find(filter)
      .populate('patient', 'firstName lastName patientId phone')
      .populate('appointment', 'date time doctor')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bills);
  } catch (error) { next(error); }
};

// @desc  Get single bill by id
// @route GET /api/bills/:id
// @access Private
const getBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId phone address')
      .populate({ path: 'appointment', populate: { path: 'doctor', select: 'firstName lastName specialisation' } })
      .populate('payments.cashier', 'email');
    if (!bill) { res.status(404); throw new Error('Bill not found.'); }
    res.json(bill);
  } catch (error) { next(error); }
};

// @desc  Get bill for a specific appointment
// @route GET /api/bills/appointment/:appointmentId
// @access Private
const getBillByAppointment = async (req, res, next) => {
  try {
    const bill = await Bill.findOne({ appointment: req.params.appointmentId })
      .populate('patient', 'firstName lastName patientId phone address')
      .populate({ path: 'appointment', populate: { path: 'doctor', select: 'firstName lastName specialisation' } })
      .populate('payments.cashier', 'email');
    if (!bill) return res.json(null);
    res.json(bill);
  } catch (error) { next(error); }
};

// @desc  Process payment for a bill
// @route POST /api/bills/:id/pay
// @access Private (cashier)
const processPayment = async (req, res, next) => {
  try {
    const { amountPaid, method, reference } = req.body;

    if (!Object.values(PAYMENT_METHODS).includes(method)) {
      res.status(400); throw new Error(`Invalid payment method. Use: ${Object.values(PAYMENT_METHODS).join(', ')}`);
    }

    const bill = await Bill.findById(req.params.id);
    if (!bill) { res.status(404); throw new Error('Bill not found.'); }
    if (bill.status === BILL_STATUS.PAID) {
      res.status(400); throw new Error('This bill has already been paid.');
    }
    if (Number(amountPaid) < bill.total) {
      res.status(400);
      throw new Error(`Amount paid (₦${amountPaid}) is less than the bill total (₦${bill.total}).`);
    }

    bill.payments.push({ amountPaid: Number(amountPaid), method, reference, cashier: req.user._id });
    bill.status = BILL_STATUS.PAID;
    await bill.save();

    const populated = await Bill.findById(bill._id)
      .populate('patient', 'firstName lastName patientId phone address')
      .populate({ path: 'appointment', populate: { path: 'doctor', select: 'firstName lastName specialisation' } })
      .populate('payments.cashier', 'email');

    res.json({ message: 'Payment processed successfully.', bill: populated });
  } catch (error) { next(error); }
};

// @desc  Get logged-in patient's own bills
// @route GET /api/bills/me
// @access Private (patient)
const getMyBills = async (req, res, next) => {
  try {
    const patientDoc = await Patient.findOne({ user: req.user._id });
    if (!patientDoc) { res.status(404); throw new Error('Patient profile not found.'); }

    const bills = await Bill.find({ patient: patientDoc._id })
      .populate({ path: 'appointment', populate: { path: 'doctor', select: 'firstName lastName' } })
      .sort({ createdAt: -1 })
      .lean();
    res.json(bills);
  } catch (error) { next(error); }
};

module.exports = { getBills, getBill, getBillByAppointment, processPayment, getMyBills };
