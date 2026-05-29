import axios from "axios";

const API_URL = "https://flashcardquizproject.onrender.com";
const token = () => localStorage.getItem("token");

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${token()}`,
    accept: "application/json",
  }
});

export const plannerService = {
  createPlanner: () => axios.post(`${API_URL}/planner/create`, {}, authHeader()), 
  getCurrentPlanner: () => axios.get(`${API_URL}/planner/current`, authHeader()),
  getTodayTasks: () => axios.get(`${API_URL}/planner/today`, authHeader()),
};