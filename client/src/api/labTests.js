import axiosInstance from './axiosInstance';

export const labTestsAPI = {
  // Doctor: request tests for an appointment
  requestTests:    (appointmentId, tests) =>
    axiosInstance.post('/lab-tests/request', { appointmentId, tests }).then(r => r.data),

  // Admin: update a test result
  updateResult:    (recordId, testId, data) =>
    axiosInstance.patch(`/lab-tests/${recordId}/tests/${testId}`, data).then(r => r.data),

  // Admin: all pending tests
  getPending:      () =>
    axiosInstance.get('/lab-tests/pending').then(r => r.data),

  // Doctor/Admin: all tests for a patient
  getForPatient:   (patientId) =>
    axiosInstance.get(`/lab-tests/patient/${patientId}`).then(r => r.data),

  // Patient: own completed results
  getMyResults:    () =>
    axiosInstance.get('/lab-tests/me').then(r => r.data),
};
