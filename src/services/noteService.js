import api from './api';

export const noteService = {
  getAll: async () => {
    const response = await api.get('/notes');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },

  getByEtudiant: async (etudiantId) => {
    const response = await api.get(`/notes/etudiant/${etudiantId}`);
    return response.data;
  },

  getByEtudiantAndMatiere: async (etudiantId, matiereId) => {
    const response = await api.get(`/notes/etudiant/${etudiantId}/matiere/${matiereId}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/notes', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/notes/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/notes/${id}`);
  },

};