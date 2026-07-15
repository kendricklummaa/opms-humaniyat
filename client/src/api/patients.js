import axiosInstance from './axiosInstance';

export const patientsAPI = {
  search:    (q)        => axiosInstance.get(`/patients?q=${encodeURIComponent(q)}`).then(r => r.data),
  getAll:    (page=1)   => axiosInstance.get(`/patients/all?page=${page}`).then(r => r.data),
  getMe:     ()         => axiosInstance.get('/patients/me').then(r => r.data),
  getById:   (id)       => axiosInstance.get(`/patients/${id}`).then(r => r.data),
  create:    (data)     => axiosInstance.post('/patients', data).then(r => r.data),
  update:    (id, data) => axiosInstance.put(`/patients/${id}`, data).then(r => r.data),
};
