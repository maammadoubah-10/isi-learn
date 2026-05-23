import api from './api';

export const typeDevoirService = {
  getAll: async () => {
    const response = await api.get('/type-devoirs');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/type-devoirs/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/type-devoirs', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/type-devoirs/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/type-devoirs/${id}`);
  },
};
