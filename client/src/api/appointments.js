import axiosInstance from './axiosInstance';

export const appointmentsAPI = {
  getSlots:  (doctorId, date)   => axiosInstance.get('/appointments/slots', { params: { doctorId, date } }).then(r => r.data),
  getAll:    (params={})        => axiosInstance.get('/appointments', { params }).then(r => r.data),
  getById:   (id)               => axiosInstance.get(`/appointments/${id}`).then(r => r.data),
  create:    (data)             => axiosInstance.post('/appointments', data).then(r => r.data),
  updateStatus: (id, status, notes='') =>
    axiosInstance.patch(`/appointments/${id}/status`, { status, notes }).then(r => r.data),
};
