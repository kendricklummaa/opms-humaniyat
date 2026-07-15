import axiosInstance from './axiosInstance';

export const reportsAPI = {
  getSummary: (params={}) => axiosInstance.get('/reports/summary', { params }).then(r => r.data),
  getVisits:  (params={}) => axiosInstance.get('/reports/visits',  { params }).then(r => r.data),
  getRevenue: (params={}) => axiosInstance.get('/reports/revenue', { params }).then(r => r.data),
};
