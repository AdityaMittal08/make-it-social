import api from './axiosInstance';

export const postsApi = {
  createPost: async (postData) => {
    const response = await api.post('/posts/', postData);
    return response.data;
  },

  getAllPostsUser: async () => {
    const response = await api.get('/posts/');
    return response.data;
  },

  getLikedPostsUser: async () => {
    const response = await api.get('/posts/liked');
    return response.data;
  },

  getDislikedPostsUser: async () => {
    const response = await api.get('/posts/disliked');
    return response.data;
  },

  getAllPostsByUsername: async (username) => {
    const response = await api.get(`/posts/user/${username}`);
    return response.data;
  },

  getLikedPostsByUsername: async (username) => {
    const response = await api.get(`/posts/user/${username}/liked`);
    return response.data;
  },

  getDislikedPostsByUsername: async (username) => {
    const response = await api.get(`/posts/user/${username}/disliked`);
    return response.data;
  },

  getAllPostsFeed: async () => {
    const response = await api.get('/posts/home');
    return response.data;
  },

  getPostById: async (postId) => {
    const response = await api.get(`/posts/${postId}`);
    return response.data;
  },

  deletePost: async (postId) => {
    const response = await api.delete(`/posts/${postId}`);
    return response.data;
  },

  reactToPost: async (postId, reactionType) => {
    const response = await api.post(`/reactions/posts/${postId}`, { reactionType });
    return response.data;
  },

  sharePost: async (postId) => {
    const response = await api.post(`/posts/${postId}/share`);
    return response.data;
  },
};
