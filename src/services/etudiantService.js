import api from './api';

export const etudiantService = {
  getAll: async () => {
    const response = await api.get('/etudiants');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/etudiants/${id}`);
    return response.data;
  },

  getByLevel: async (level) => {
    const response = await api.get(`/etudiants/level/${level}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/etudiants', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/etudiants/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/etudiants/${id}`);
  },
};