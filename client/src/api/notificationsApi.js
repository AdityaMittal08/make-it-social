import api from './axiosInstance';

export const notificationsApi = {
  getNotifications: async (params = {}) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  markAllRead: async () => {
    const response = await api.patch('/notifications/read');
    return response.data;
  },

  markRead: async (notificationId) => {
    const response = await api.patch(`/notifications/${notificationId}/read`);
    return response.data;
  },
};
