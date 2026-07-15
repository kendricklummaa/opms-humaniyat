require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientsRoutes');
const doctorRoutes = require('./routes/doctorsRoutes');
const departmentRoutes = require('./routes/departmentsRoutes');
const appointmentRoutes = require('./routes/appointmentsRoutes');
const medicalRecordRoutes = require('./routes/medicalrecordsRoutes');
const billRoutes = require('./routes/billsRoutes');
const reportRoutes = require('./routes/reportsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const labTestRoutes = require('./routes/labTestsRoutes');

// Connect to MongoDB
connectDB();

const app = express();
const clientBuildPath = path.resolve(__dirname, '../client/dist');
const clientBuildExists = fs.existsSync(path.join(clientBuildPath, 'index.html'));

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OPMS API is running', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/lab-tests', labTestRoutes);

// Serve the React client when the production build exists.
if (clientBuildExists) {
  app.use(express.static(clientBuildPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`OPMS Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
