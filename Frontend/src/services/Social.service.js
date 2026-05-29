import axios from 'axios';

const API_URL = 'https://flashcardquizproject.onrender.com/social/posts';

const getAuthHeader = () => {
  const token = localStorage.getItem('token'); 
  return { 
    'Authorization': `Bearer ${token}`,
    'accept': 'application/json'
  };
};

export const socialService = {
  // Lấy danh sách bài viết
  getPosts: (page = 1, limit = 20) => {
    return axios.get(`${API_URL}?page=${page}&limit=${limit}`, {
      headers: getAuthHeader()
    });
  },

  createPost: (formData) => {
    return axios.post(`${API_URL}/create`, formData, {
      headers: { 
        ...getAuthHeader(),
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
  },
  toggleLike: (postId) => {
    return axios.post(`${API_URL}/${postId}/like`, {}, {
      headers: getAuthHeader()
    });
  },

  getComments: (postId) => {
    return axios.get(`${API_URL}/${postId}/comments`, {
      headers: getAuthHeader()
    });
  },

  addComment: (postId, content) => {
    const params = new URLSearchParams();
    params.append('content', content);
    return axios.post(`${API_URL}/${postId}/comment`, params, {
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
  },

  deletePost: (postId) => {
    return axios.delete(`${API_URL}/${postId}`, {
      headers: getAuthHeader()
    });
  }
};