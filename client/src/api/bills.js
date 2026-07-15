import axiosInstance from './axiosInstance';

export const billsAPI = {
  getAll:           (params={})     => axiosInstance.get('/bills', { params }).then(r => r.data),
  getMe:            ()              => axiosInstance.get('/bills/me').then(r => r.data),
  getById:          (id)            => axiosInstance.get(`/bills/${id}`).then(r => r.data),
  getByAppointment: (appointmentId) => axiosInstance.get(`/bills/appointment/${appointmentId}`).then(r => r.data),
  processPayment:   (id, data)      => axiosInstance.post(`/bills/${id}/pay`, data).then(r => r.data),
};
