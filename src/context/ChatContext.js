import React, { createContext, useState, useContext, useEffect } from "react";
import {
  getConversations as apiGetConversations,
  getConversation as apiGetConversation,
  createConversation as apiCreateConversation,
  sendMessage as apiSendMessage,
  deleteConversation as apiDeleteConversation,
} from "../services/api";

const ChatContext = createContext();

export const useChat = () => {
  return useContext(ChatContext);
};

// Mock API functions for fallback
const mockApi = {
  getConversations: () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const conversations = JSON.parse(
          localStorage.getItem("conversations") || "[]"
        );
        resolve(conversations);
      }, 300);
    });
  },

  getConversation: (id) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const conversations = JSON.parse(
          localStorage.getItem("conversations") || "[]"
        );
        const conversation = conversations.find((conv) => conv._id === id);
        resolve(conversation || null);
      }, 300);
    });
  },

  createConversation: () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const conversations = JSON.parse(
          localStorage.getItem("conversations") || "[]"
        );
        const newConversation = {
          _id: Date.now().toString(),
          userId: "mock-user-id",
          title: "New Conversation",
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        conversations.unshift(newConversation);
        localStorage.setItem("conversations", JSON.stringify(conversations));
        resolve(newConversation);
      }, 500);
    });
  },

  sendMessage: (id, message) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const conversations = JSON.parse(
          localStorage.getItem("conversations") || "[]"
        );
        const conversationIndex = conversations.findIndex(
          (conv) => conv._id === id
        );

        if (conversationIndex !== -1) {
          // Add user message
          conversations[conversationIndex].messages.push({
            text: message,
            isUser: true,
            timestamp: new Date().toISOString(),
          });

          // Generate AI response
          const aiResponse = getAIResponse(message);

          // Add AI response after a short delay
          setTimeout(() => {
            conversations[conversationIndex].messages.push({
              text: aiResponse,
              isUser: false,
              timestamp: new Date().toISOString(),
            });

            // Update conversation title if it's the first message
            if (conversations[conversationIndex].messages.length === 2) {
              conversations[conversationIndex].title =
                message.length > 30
                  ? message.substring(0, 30) + "..."
                  : message;
            }

            conversations[conversationIndex].updatedAt =
              new Date().toISOString();
            localStorage.setItem(
              "conversations",
              JSON.stringify(conversations)
            );
          }, 1000);

          resolve(conversations[conversationIndex]);
        }
      }, 300);
    });
  },

  deleteConversation: (id) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let conversations = JSON.parse(
          localStorage.getItem("conversations") || "[]"
        );
        conversations = conversations.filter((conv) => conv._id !== id);
        localStorage.setItem("conversations", JSON.stringify(conversations));
        resolve({ message: "Conversation removed" });
      }, 300);
    });
  },
};

// Simple AI response function for fallback
const getAIResponse = (userMessage) => {
  const responses = [
    "I'm here to help! How can I assist you today?",
    "That's an interesting question. Let me think about that...",
    "I understand what you're asking. Here's what I can tell you...",
    "Thanks for your message. I'm processing your request.",
    "I'm BavAI, your personal assistant. How can I make your day better?",
  ];

  // Simple pattern matching for more contextual responses
  if (
    userMessage.toLowerCase().includes("hello") ||
    userMessage.toLowerCase().includes("hi")
  ) {
    return "Hello there! How can I help you today?";
  } else if (userMessage.toLowerCase().includes("thank")) {
    return "You're welcome! Is there anything else I can help with?";
  } else if (userMessage.toLowerCase().includes("name")) {
    return "I'm BavAI, your personal assistant!";
  } else if (userMessage.toLowerCase().includes("weather")) {
    return "I don't have access to real-time weather data, but I can help you find weather information if you tell me your location.";
  } else if (userMessage.toLowerCase().includes("how are you")) {
    return "I'm just a program, but I'm functioning well! How can I help you today?";
  }

  // Return a random response if no patterns match
  return responses[Math.floor(Math.random() * responses.length)];
};

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useMockApi, setUseMockApi] = useState(false);

  useEffect(() => {
    if (conversations.length === 0) {
      fetchConversations();
    }
  }, []);

  // Try real API first, fallback to mock if it fails
  const tryApiCall = async (apiCall, mockCall) => {
    if (useMockApi) {
      return await mockCall();
    }

    try {
      return await apiCall();
    } catch (err) {
      console.warn("API call failed, falling back to mock API:", err);
      setUseMockApi(true);
      return await mockCall();
    }
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const data = await tryApiCall(
        () => apiGetConversations(),
        () => mockApi.getConversations()
      );
      setConversations(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch conversations");
      setLoading(false);
    }
  };

  const selectConversation = async (id) => {
    try {
      setLoading(true);
      const conversation = await tryApiCall(
        () => apiGetConversation(id),
        () => mockApi.getConversation(id)
      );
      setCurrentConversation(conversation);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch conversation");
      setLoading(false);
    }
  };

  const newConversation = async () => {
    try {
      setLoading(true);
      const conversation = await tryApiCall(
        () => apiCreateConversation(),
        () => mockApi.createConversation()
      );
      setConversations([conversation, ...conversations]);
      setCurrentConversation(conversation);
      setLoading(false);
      return conversation;
    } catch (err) {
      setError("Failed to create conversation");
      setLoading(false);
      throw err;
    }
  };

  const sendNewMessage = async (message) => {
    try {
      if (!currentConversation) {
        const newConv = await newConversation();
        const updatedConv = await tryApiCall(
          () => apiSendMessage(newConv._id, message),
          () => mockApi.sendMessage(newConv._id, message)
        );
        setCurrentConversation(updatedConv);
        setConversations((prev) =>
          prev.map((conv) =>
            conv._id === updatedConv._id ? updatedConv : conv
          )
        );
        return updatedConv;
      } else {
        const updatedConv = await tryApiCall(
          () => apiSendMessage(currentConversation._id, message),
          () => mockApi.sendMessage(currentConversation._id, message)
        );
        setCurrentConversation(updatedConv);
        setConversations((prev) =>
          prev.map((conv) =>
            conv._id === updatedConv._id ? updatedConv : conv
          )
        );
        return updatedConv;
      }
    } catch (err) {
      setError("Failed to send message");
      throw err;
    }
  };

  const removeConversation = async (id) => {
    try {
      await tryApiCall(
        () => apiDeleteConversation(id),
        () => mockApi.deleteConversation(id)
      );
      setConversations((prev) => prev.filter((conv) => conv._id !== id));
      if (currentConversation && currentConversation._id === id) {
        setCurrentConversation(null);
      }
    } catch (err) {
      setError("Failed to delete conversation");
      throw err;
    }
  };

  const value = {
    conversations,
    currentConversation,
    loading,
    error,
    useMockApi,
    selectConversation,
    newConversation,
    sendNewMessage,
    removeConversation,
    fetchConversations,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
