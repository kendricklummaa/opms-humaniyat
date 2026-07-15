const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  CASHIER: 'cashier',
  PATIENT: 'patient',
};

const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const BILL_STATUS = {
  UNPAID: 'unpaid',
  PAID: 'paid',
};

const PAYMENT_METHODS = {
  CASH: 'cash',
  TRANSFER: 'transfer',
  POS: 'pos',
};

module.exports = { ROLES, APPOINTMENT_STATUS, BILL_STATUS, PAYMENT_METHODS };
