import api from './api';

export const enseignementService = {
  getAll: async () => {
    const response = await api.get('/enseignements');
    return response.data;
  },

  getByMatiereId: async (matiereId) => {
    const response = await api.get(`/matiere/${matiereId}/enseignements`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/enseignements', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/enseignements/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/enseignements/${id}`);
  },
};
