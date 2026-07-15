/**
 * OPMS Database Seeder
 * Run with: npm run seed
 * Creates one account per role + test departments + a test patient
 * WARNING: clears all existing data first
 */
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');
};

const seedData = async () => {
  await connectDB();

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Patient.deleteMany({}),
    Doctor.deleteMany({}),
    Department.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Create departments
  const departments = await Department.insertMany([
    { name: 'General Medicine', description: 'General outpatient consultations' },
    { name: 'Paediatrics', description: 'Children health services' },
    { name: 'Obstetrics & Gynaecology', description: 'Women health services' },
    { name: 'Surgery', description: 'Surgical consultations' },
    { name: 'Dental', description: 'Dental services' },
  ]);
  console.log(`${departments.length} departments created`);

  // Create admin user
  const adminUser = await User.create({
    email: 'admin@fmckeffi.gov.ng',
    password: 'Admin@1234',
    role: 'admin',
  });

  // Create doctor user
  const doctorUser = await User.create({
    email: 'doctor@fmckeffi.gov.ng',
    password: 'Doctor@1234',
    role: 'doctor',
  });

  // Create nurse user
  const nurseUser = await User.create({
    email: 'nurse@fmckeffi.gov.ng',
    password: 'Nurse@1234',
    role: 'nurse',
  });

  // Create cashier user
  const cashierUser = await User.create({
    email: 'cashier@fmckeffi.gov.ng',
    password: 'Cashier@1234',
    role: 'cashier',
  });

  // Create patient user
  const patientUser = await User.create({
    email: 'patient@test.com',
    password: 'Patient@1234',
    role: 'patient',
  });

  // Create Doctor profile
  await Doctor.create({
    user: doctorUser._id,
    firstName: 'Aminu',
    lastName: 'Bello',
    specialisation: 'General Medicine',
    qualification: 'MBBS, FMCP',
    department: departments[0]._id,
    isAvailable: true,
    phone: '08012345678',
  });

  // Create Patient profile
  const patient = await Patient.create({
    user: patientUser._id,
    firstName: 'Fatima',
    lastName: 'Suleiman',
    dateOfBirth: new Date('1990-05-15'),
    gender: 'female',
    phone: '08098765432',
    address: '12 Hospital Road, Keffi, Nasarawa State',
    bloodGroup: 'O+',
    nextOfKin: { name: 'Ibrahim Suleiman', relationship: 'Spouse', phone: '08011111111' },
  });

  console.log('\n=== SEED COMPLETE ===');
  console.log('Test accounts:');
  console.log('  Admin    -> admin@fmckeffi.gov.ng     / Admin@1234');
  console.log('  Doctor   -> doctor@fmckeffi.gov.ng    / Doctor@1234');
  console.log('  Nurse    -> nurse@fmckeffi.gov.ng     / Nurse@1234');
  console.log('  Cashier  -> cashier@fmckeffi.gov.ng   / Cashier@1234');
  console.log('  Patient  -> patient@test.com           / Patient@1234');
  console.log(`  Patient ID: ${patient.patientId}`);
  console.log('===================\n');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
