import axios from "axios";

const API_URL = "https://flashcardquizproject.onrender.com";

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { 
      Authorization: `Bearer ${token}`,
      accept: "application/json"
    }
  };
};

const adminService = {
  // Lấy thống kê tổng quan (Cho trang Dashboard)
  getStats: () => axios.get(`${API_URL}/admin/stats`, getAuthHeader()),

  // Lấy danh sách users (Có phân trang)
  getUsers: (page = 1, limit = 50) => 
    axios.get(`${API_URL}/admin/users?page=${page}&limit=${limit}`, getAuthHeader()),

  // Lấy danh sách decks
  getDecks: (page = 1, limit = 50) => 
    axios.get(`${API_URL}/admin/decks?page=${page}&limit=${limit}`, getAuthHeader()),

  // Chi tiết 1 user (Cho Modal)
  getUserDetail: (userId) => 
    axios.get(`${API_URL}/admin/users/${userId}`, getAuthHeader()),

  // Xóa user
  deleteUser: (userId) => 
    axios.delete(`${API_URL}/admin/users/${userId}`, getAuthHeader()),

  // Cập nhật quyền (Admin/User)
  updateUserRole: (userId, role) => {
    const formData = new URLSearchParams();
    formData.append('role', role);
    return axios.put(`${API_URL}/admin/users/${userId}/role`, formData, {
      headers: {
        ...getAuthHeader().headers,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
  }
};

export default adminService;