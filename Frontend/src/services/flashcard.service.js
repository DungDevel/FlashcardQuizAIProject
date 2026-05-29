import axios from "axios";

const API_URL = "https://flashcardquizproject.onrender.com";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token"); 
  return {
    Authorization: `Bearer ${token}`,
    accept: "application/json",
  };
};

export const flashcardService = {

  getDecks: async () => {
    const response = await axios.get(`${API_URL}/deck/list`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  createDeck: async (name, description = "") => {
    const params = new URLSearchParams();
    params.append("name", name);
    params.append("description", description);

    const response = await axios.post(`${API_URL}/deck/create`, params, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },

  deleteDeck: async (deckId) => {
    const response = await axios.delete(`${API_URL}/deck/delete/${deckId}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },
  getFlashcardsByDeck: async (deckId) => {
    const response = await axios.get(`${API_URL}/flashcards/by-deck`, {
      params: { deck_id: deckId },
      headers: getAuthHeaders(),
    });
    return response.data;
  },
  getProgressByDeck: async (deckId) => {
    const response = await axios.get(`${API_URL}/flashcards/progress/by-deck`, {
      params: { deck_id: deckId },
      headers: getAuthHeaders(),
    });
    return response.data;
  },
  generateFlashcards: async (deckId, file) => {
    const formData = new FormData();
    formData.append("deck_id", deckId);
    formData.append("file", file);

    const response = await axios.post(`${API_URL}/flashcards/generate`, formData, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
  updateProgress: async (flashcardId, deckId, status) => {
    const params = new URLSearchParams();
    params.append("flashcard_id", flashcardId);
    params.append("deck_id", deckId);
    params.append("status", status);

    const response = await axios.post(`${API_URL}/flashcards/progress/update`, params, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },
  deleteFlashcard: async (flashcardId) => {
    const response = await axios.delete(`${API_URL}/flashcards/delete`, {
      params: { flashcard_id: flashcardId },
      headers: getAuthHeaders(),
    });
    return response.data;
  },
  getMyProfile: async () => {
    const token = localStorage.getItem("token");
    const response = await axios.get(`${API_URL}/my-profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; 
  },

  //  Cập nhật profile 
  updateProfile: async (formData) => {
    const token = localStorage.getItem("token");
    const response = await axios.put(`${API_URL}/edit-profile`, formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
  getProgressByDeck: async (deckId) => {
    try {
      const response = await axios.get(`${API_URL}/flashcards/progress/by-deck`, {
        params: { deck_id: deckId },
        headers: getAuthHeaders(),
      });
      return response.data; 
    } catch (error) {
      console.error("Lỗi lấy tiến độ bộ thẻ:", error);
      throw error;
    }
  },
  updateProgress: async (flashcardId, deckId, status = 'done') => {
    try {
      const params = new URLSearchParams();
      params.append("flashcard_id", flashcardId);
      params.append("deck_id", deckId);
      params.append("status", status); 

      const response = await axios.post(`${API_URL}/flashcards/progress/update`, params, {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      return response.data;
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái thẻ:", error);
      throw error;
    }
  },
 deleteFlashcard: async (flashcardId) => {
  const response = await axios.delete(`${API_URL}/flashcards/delete`, {
    params: { flashcard_id: flashcardId }, // Axios sẽ tự chuyển thành ?flashcard_id=...
    headers: getAuthHeaders(), // Sử dụng hàm getAuthHeaders bạn đã định nghĩa ở dòng 5
  });
  return response.data;
},
};
