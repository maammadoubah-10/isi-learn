import api from './api';

export const devoirService = {
  getAll: async () => {
    const response = await api.get('/devoirs');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/devoirs/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/devoirs', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/devoirs/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/devoirs/${id}`);
  },
};