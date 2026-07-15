const mongoose = require('mongoose');
const { BILL_STATUS, PAYMENT_METHODS } = require('../config/constants');

const billItemSchema = new mongoose.Schema({
  service: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
});

const paymentSchema = new mongoose.Schema({
  amountPaid: { type: Number, required: true },
  method: { type: String, enum: Object.values(PAYMENT_METHODS), required: true },
  cashier: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paidAt: { type: Date, default: Date.now },
  reference: { type: String, trim: true }, // optional transaction ref
});

const billSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    items: [billItemSchema],
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(BILL_STATUS),
      default: BILL_STATUS.UNPAID,
    },
    payments: [paymentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bill', billSchema);
