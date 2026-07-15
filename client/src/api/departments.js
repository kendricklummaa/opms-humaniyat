import axiosInstance from './axiosInstance';

export const departmentsAPI = {
  getAll:  ()     => axiosInstance.get('/departments').then(r => r.data),
  create:  (data) => axiosInstance.post('/departments', data).then(r => r.data),
};
