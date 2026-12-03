import api from "./axiosInstance";

export const newsApi = {
  fetchLatestNews: async (pageParam = null, options = {}) => {
    const params = {};

    if (pageParam && typeof pageParam === "object") {
      if (pageParam.cursor) params.cursor = pageParam.cursor;
      if (pageParam.limit) params.limit = pageParam.limit;
      if (pageParam.q) params.q = pageParam.q;
    } else {
      if (pageParam) params.cursor = pageParam;
      if (options.limit) params.limit = options.limit;
      if (options.q) params.q = options.q;
    }

    const response = await api.get("/news/latest", { params });
    return response.data;
  },
};