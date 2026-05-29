import api from "./api";

export const authService = {
  login: async (username, password) => {
    try {
      const response = await api.post("/login", { username, password });
      return response.data;
    } catch (error) {
      throw (
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Login failed!"
      );
    }
  },

  register: async (email, username, password) => {
    try {
      const response = await api.post("/register", {
        email,
        username,
        password,
      });
      return response.data;
    } catch (error) {
      const serverMessage =
        error.response?.data?.detail || error.response?.data?.message;
      throw serverMessage || "Registration failed!";
    }
  },

  verifyToken: async () => {
    try {
      const response = await api.get("/verify-token");
      return response.data;
    } catch (error) {
      throw error.response?.data?.detail || "Session Expired!";
    }
  },
  forgotPassword: async (email) => {
    try {
      const response = await api.post("/forgot-password", { email });
      return response.data;
    } catch (error) {
      throw error.response?.data?.detail || "Failed to send OTP";
    }
  },

  resetPassword: async (email, reset_code, new_password) => {
    try {
      const response = await api.post("/reset-password", {
        email,
        reset_code,
        new_password,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.detail || "Reset password failed";
    }
  },
};