import axiosInstance from './axiosInstance';

export const doctorsAPI = {
  getAll:           (params={}) => axiosInstance.get('/doctors', { params }).then(r => r.data),
  getMe:            ()          => axiosInstance.get('/doctors/me').then(r => r.data),
  getById:          (id)        => axiosInstance.get(`/doctors/${id}`).then(r => r.data),
  toggleAvailability: ()        => axiosInstance.patch('/doctors/availability').then(r => r.data),
};
