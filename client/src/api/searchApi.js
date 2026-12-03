import api from './axiosInstance';

export const searchApi = {
  search: async (q, type = 'all', limit = 10) => {
    const response = await api.get('/search', {
      params: { q, type, limit },
    });
    return response.data;
  },
};
