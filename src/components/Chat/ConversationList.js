import React, { useState } from "react";
import { useChat } from "../../context/ChatContext";
import "./Chat.css";

const ConversationList = () => {
  const {
    conversations,
    currentConversation,
    selectConversation,
    newConversation,
    removeConversation,
    error,
    loading,
    useMockApi,
  } = useChat();

  const [localError, setLocalError] = useState("");

  const handleNewConversation = async () => {
    try {
      setLocalError("");
      await newConversation();
    } catch (err) {
      setLocalError("Failed to create a new conversation. Please try again.");
      console.error("New conversation error:", err);
    }
  };

  return (
    <div className="conversation-list">
      <div className="conversation-header">
        <h3>Conversations</h3>
        <button onClick={handleNewConversation} className="new-chat-btn">
          + New Chat
        </button>
      </div>

      <div className="api-status">
        {useMockApi ? (
          <span className="api-status-mock">Using offline mode</span>
        ) : (
          <span className="api-status-live">Connected to AI</span>
        )}
      </div>

      {(error || localError) && (
        <div className="error-banner">{error || localError}</div>
      )}

      {loading && conversations.length === 0 ? (
        <div className="loading-conversations">
          <div className="loading-spinner"></div>
          <span>Loading conversations...</span>
        </div>
      ) : (
        <div className="conversations">
          {conversations.length === 0 ? (
            <div className="empty-conversations">
              <p>No conversations yet</p>
              <p>Start a new chat to begin!</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation._id}
                className={`conversation-item ${
                  currentConversation?._id === conversation._id ? "active" : ""
                }`}
                onClick={() => selectConversation(conversation._id)}
              >
                <div className="conversation-title">{conversation.title}</div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      window.confirm(
                        "Are you sure you want to delete this conversation?"
                      )
                    ) {
                      removeConversation(conversation._id);
                    }
                  }}
                  className="delete-conv-btn"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ConversationList;
