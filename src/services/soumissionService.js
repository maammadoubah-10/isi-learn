import api from './api';

export const soumissionService = {
  // Étudiant — soumettre un devoir (avec fichier)
  soumettre: async (formData) => {
    const response = await api.post('/soumissions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Enseignant — toutes les soumissions (filtrables)
  getAll: async (params = {}) => {
    const response = await api.get('/soumissions', { params });
    return response.data;
  },

  // Une soumission
  getById: async (id) => {
    const response = await api.get(`/soumissions/${id}`);
    return response.data;
  },

  // Enseignant — corriger
  corriger: async (id, { note, feedback }) => {
    const response = await api.put(`/soumissions/${id}/corriger`, { note, feedback });
    return response.data;
  },

  // Soumissions d'un étudiant
  getByEtudiant: async (etudiantId) => {
    const response = await api.get(`/soumissions/etudiant/${etudiantId}`);
    return response.data;
  },
};