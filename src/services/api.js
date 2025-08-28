import axios from "axios";

const API_URL = "https://bavai-backend.onrender.com/api";

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Conversation APIs
export const getConversations = () => {
  return api.get('/chat').then(res => res.data);
};

export const getConversation = (id) => {
  return api.get(`/chat/${id}`).then(res => res.data);
};

export const createConversation = () => {
  // Remove the userId parameter as it's now handled by the backend
  return api.post('/chat').then(res => res.data);
};

export const sendMessage = (id, message) => {
  return api.post(`/chat/${id}/message`, { message }).then(res => res.data);
};

export const deleteConversation = (id) => {
  return api.delete(`/chat/${id}`).then(res => res.data);
};

export default api;
