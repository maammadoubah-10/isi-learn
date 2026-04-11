import api from './api';

export const semestreService = {
  getAll: async () => {
    const response = await api.get('/semestres');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/semestres/${id}`);
    return response.data;
  },

  getBulletinEtudiant: async (semestreId) => {
    const response = await api.get(`/bulletins/etudiant/${semestreId}`);
    return response.data;
  },

  telechargerBulletin: async (semestreId) => {
    const response = await api.get(
      `/bulletins/etudiant/${semestreId}/telecharger`,
      { responseType: 'blob' }
    );
    return response.data;
  },
};