import axios from "axios";

const API_BASE = "https://flashcardquizproject.onrender.com/dashboard";
const token = () => localStorage.getItem("token");

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${token()}`,
    accept: "application/json",
  },
});

export const dashboardService = {
  getOverview: () => axios.get(`${API_BASE}/overview`, authHeader()),
  getWeekly: () => axios.get(`${API_BASE}/weekly`, authHeader()),
  getStreaks: () => axios.get(`${API_BASE}/streaks`, authHeader()),
  getPrediction: () => axios.get(`${API_BASE}/ai-prediction`, authHeader()),
};