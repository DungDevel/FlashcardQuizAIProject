import axios from "axios";

const API_URL = "https://flashcardquizproject.onrender.com";
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

export const notificationService = {
  // GET /notifications/vapid-public-key và POST /notifications/subscribe
  subscribeUser: async () => {
    try {
      const res = await axios.get(`${API_URL}/notifications/vapid-public-key`);
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: res.data.vapid_public_key,
      });
      
      const subData = JSON.parse(JSON.stringify(subscription));
      return await axios.post(`${API_URL}/notifications/subscribe`, {
        endpoint: subData.endpoint,
        p256dh: subData.keys.p256dh,
        auth: subData.keys.auth
      }, authHeader());
    } catch (e) { console.warn("Thông báo: User từ chối hoặc trình duyệt không hỗ trợ."); }
  },

  // GET /notifications/check-tasks
  checkTasks: () => axios.get(`${API_URL}/notifications/check-tasks`, authHeader()),

  // POST /notifications/send-reminder
  sendReminder: () => axios.post(`${API_URL}/notifications/send-reminder`, {}, authHeader()),

  // DELETE /notifications/unsubscribe
  unsubscribe: () => axios.delete(`${API_URL}/notifications/unsubscribe`, authHeader())
};