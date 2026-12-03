import api from './axiosInstance';

export const feedApi = {
  getFeed: async (params = {}) => {
    const response = await api.get('/feed', { params });
    return response.data;
  },

  getRecentPosts: async (limit = 3) => {
    const response = await api.get('/feed/recent', { params: { limit } });
    return response.data;
  },

  getTopPosts: async (limit = 3) => {
    const response = await api.get('/feed/top', { params: { limit } });
    return response.data;
  },
};
