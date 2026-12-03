import api from './axiosInstance';

export const usersApi = {
  fetchUsername: async (username) => {
    const response = await api.get(`/users/${username}`);
    return response.data;
  },

  fetchUserById: async () => {
    const response = await api.get('/users/');
    return response.data;
  },

  fetchAllUsersExplore: async () => {
    const response = await api.get('/users/all/explore');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.patch('/users/me', profileData);
    return response.data;
  },
};
