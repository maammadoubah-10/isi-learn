import api from './api';

export const classeService = {
  getAll: async () => {
    const response = await api.get('/classes');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/classes/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/classes', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/classes/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/classes/${id}`);
  },
};