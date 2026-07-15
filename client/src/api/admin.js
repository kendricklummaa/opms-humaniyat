import axiosInstance from './axiosInstance';

export const adminAPI = {
  getUsers:          (params={})  => axiosInstance.get('/admin/users', { params }).then(r => r.data),
  createStaff:       (data)       => axiosInstance.post('/admin/users', data).then(r => r.data),
  toggleUserStatus:  (id)         => axiosInstance.patch(`/admin/users/${id}/status`).then(r => r.data),
  getDepartments:    ()           => axiosInstance.get('/admin/departments').then(r => r.data),
  createDepartment:  (data)       => axiosInstance.post('/admin/departments', data).then(r => r.data),
  deleteDepartment:  (id)         => axiosInstance.delete(`/admin/departments/${id}`).then(r => r.data),
};
