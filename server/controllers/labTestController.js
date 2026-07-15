const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// @desc  Doctor requests one or more lab tests on an existing medical record
// @route POST /api/lab-tests/request
// @access Private (doctor)
const requestTests = async (req, res, next) => {
  try {
    const { appointmentId, tests } = req.body;
    // tests: [{ testName }]

    if (!appointmentId) { res.status(400); throw new Error('appointmentId is required.'); }
    if (!Array.isArray(tests) || tests.length === 0) {
      res.status(400); throw new Error('Provide at least one test name.');
    }

    let record = await MedicalRecord.findOne({ appointment: appointmentId });
    if (!record) { res.status(404); throw new Error('Medical record not found for this appointment. Save consultation first.'); }

    const newTests = tests.map(t => ({
      testName: t.testName.trim(),
      requestedBy: req.user._id,
      requestDate: new Date(),
      status: 'pending',
    }));

    record.labTests.push(...newTests);
    await record.save();

    // Return only the newly added tests for convenience
    const added = record.labTests.slice(-newTests.length);
    res.status(201).json({ message: `${newTests.length} test(s) requested.`, tests: added });
  } catch (error) { next(error); }
};

// @desc  Admin/lab officer enters result and marks a test completed
// @route PATCH /api/lab-tests/:recordId/tests/:testId
// @access Private (admin)
const updateTestResult = async (req, res, next) => {
  try {
    const { recordId, testId } = req.params;
    const { result, notes, status } = req.body;

    const record = await MedicalRecord.findById(recordId);
    if (!record) { res.status(404); throw new Error('Medical record not found.'); }

    const test = record.labTests.id(testId);
    if (!test) { res.status(404); throw new Error('Lab test not found.'); }

    if (result !== undefined)  test.result = result;
    if (notes  !== undefined)  test.notes  = notes;
    if (status === 'completed') {
      test.status        = 'completed';
      test.completedDate = new Date();
      test.completedBy   = req.user._id;
    }

    await record.save();
    res.json({ message: 'Lab test updated.', test });
  } catch (error) { next(error); }
};

// @desc  Get all pending lab tests across all records (admin view)
// @route GET /api/lab-tests/pending
// @access Private (admin)
const getPendingTests = async (req, res, next) => {
  try {
    // Aggregate: unwind labTests, filter pending, return flat list
    const results = await MedicalRecord.aggregate([
      { $match: { 'labTests.0': { $exists: true } } },
      { $unwind: '$labTests' },
      { $match: { 'labTests.status': 'pending' } },
      { $lookup: { from: 'patients',     localField: 'patient', foreignField: '_id', as: 'patientInfo' } },
      { $lookup: { from: 'appointments', localField: 'appointment', foreignField: '_id', as: 'apptInfo' } },
      { $unwind: { path: '$patientInfo', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$apptInfo',    preserveNullAndEmptyArrays: true } },
      {
        $project: {
          recordId: '$_id',
          testId:   '$labTests._id',
          testName: '$labTests.testName',
          status:   '$labTests.status',
          requestDate: '$labTests.requestDate',
          patientName: { $concat: ['$patientInfo.firstName', ' ', '$patientInfo.lastName'] },
          patientId:   '$patientInfo.patientId',
          visitDate:   '$apptInfo.date',
        },
      },
      { $sort: { requestDate: 1 } },
    ]);
    res.json(results);
  } catch (error) { next(error); }
};

// @desc  Get all lab tests for a specific patient (doctor/admin view)
// @route GET /api/lab-tests/patient/:patientId
// @access Private (doctor, admin)
const getPatientLabTests = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({
      patient: req.params.patientId,
      'labTests.0': { $exists: true },
    })
      .populate('appointment', 'date time')
      .populate('labTests.requestedBy', 'email')
      .populate('labTests.completedBy', 'email')
      .select('appointment labTests')
      .lean();

    // Flatten into a single array with visit context
    const tests = [];
    records.forEach(r => {
      r.labTests.forEach(t => {
        tests.push({ ...t, visitDate: r.appointment?.date, recordId: r._id });
      });
    });

    tests.sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));
    res.json(tests);
  } catch (error) { next(error); }
};

// @desc  Patient views their own completed lab results
// @route GET /api/lab-tests/me
// @access Private (patient)
const getMyLabResults = async (req, res, next) => {
  try {
    const patientDoc = await Patient.findOne({ user: req.user._id });
    if (!patientDoc) { res.status(404); throw new Error('Patient profile not found.'); }

    const records = await MedicalRecord.find({
      patient: patientDoc._id,
      'labTests.0': { $exists: true },
    })
      .populate('appointment', 'date time')
      .select('appointment labTests')
      .lean();

    const results = [];
    records.forEach(r => {
      r.labTests
        .filter(t => t.status === 'completed')
        .forEach(t => results.push({ ...t, visitDate: r.appointment?.date, recordId: r._id }));
    });

    results.sort((a, b) => new Date(b.completedDate) - new Date(a.completedDate));
    res.json(results);
  } catch (error) { next(error); }
};

module.exports = { requestTests, updateTestResult, getPendingTests, getPatientLabTests, getMyLabResults };
