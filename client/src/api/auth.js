import axiosInstance from './axiosInstance';

export const authAPI = {
  login: async (credentials) => {
    const { data } = await axiosInstance.post('/auth/login', credentials);
    return data;
  },
  register: async (formData) => {
    const { data } = await axiosInstance.post('/auth/register', formData);
    return data;
  },
  getMe: async () => {
    const { data } = await axiosInstance.get('/auth/me');
    return data;
  },
};
