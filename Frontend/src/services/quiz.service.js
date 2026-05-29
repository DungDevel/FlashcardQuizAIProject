import axios from "axios";

const API_URL = "https://flashcardquizproject.onrender.com";
const token = () => localStorage.getItem("token");

const authHeader = (type = "json") => {
  const headers = {
    Authorization: `Bearer ${token()}`,
    accept: "application/json",
  };
  if (type === "form") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else if (type === "multipart") {
    headers["Content-Type"] = "multipart/form-data";
  }
  return { headers };
};

export const quizService = {
  getDecks: () => axios.get(`${API_URL}/deck/list`, authHeader()),
  
  getQuizzesByDeck: (deckId, type = "multiple") =>
    axios.get(`${API_URL}/quiz/deck/${deckId}?quiz_type=${type}`, authHeader()),
  
  startSession: (deckId, type = "multiple", limit = 20) => {
    const body = new URLSearchParams();
    body.append("deck_id", deckId);
    body.append("quiz_type", type);
    body.append("limit", limit);
    return axios.post(`${API_URL}/quiz/session/start`, body, authHeader("form"));
  },

  // submitAnswer: (quizId, ans) => {
  //   const body = new URLSearchParams();
  //   body.append("quiz_id", quizId);
  //   body.append("user_answer", ans);
  //   return axios.post(`${API_URL}/quiz/session/answer`, body, authHeader("form"));
  // },
  submitAnswer: (quizId, ans, taskId) => {
    const body = new URLSearchParams();
    body.append("quiz_id", quizId);
    body.append("user_answer", ans);

    if (taskId) {
        body.append("task_id", taskId);
    }

    return axios.post(
        `${API_URL}/quiz/session/answer`,
        body,
        authHeader("form")
    );
},

  getSRSStats: (id) => axios.get(`${API_URL}/quiz/srs-stats/${id}`, authHeader()),

  generateQuiz: async (deckId, file, quizType) => {
    const formData = new FormData();
    formData.append("deck_id", String(deckId)); 
    formData.append("file", file);
    formData.append("quiz_type", quizType);

    return axios.post(`${API_URL}/quiz/generate`, formData, {
      headers: {
        ...authHeader().headers,
        "Content-Type": "multipart/form-data",
      },
    });
  },
};