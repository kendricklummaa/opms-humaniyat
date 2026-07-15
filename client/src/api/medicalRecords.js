import axiosInstance from './axiosInstance';

export const medicalRecordsAPI = {
  recordVitals:     (data)          => axiosInstance.post('/medical-records/vitals', data).then(r => r.data),
  saveConsultation: (data)          => axiosInstance.post('/medical-records', data).then(r => r.data),
  getByAppointment: (appointmentId) => axiosInstance.get(`/medical-records/appointment/${appointmentId}`).then(r => r.data),
  getPatientHistory:(patientId)     => axiosInstance.get(`/medical-records/patient/${patientId}`).then(r => r.data),
  getMyRecords:     ()              => axiosInstance.get('/medical-records/me').then(r => r.data),
};
