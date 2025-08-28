import React, { useState, useRef, useEffect } from "react";
import { useChat } from "../../context/ChatContext";
import Message from "./Message";
import "./Chat.css";

const ChatWindow = () => {
  const [message, setMessage] = useState("");
  const { currentConversation, sendNewMessage, loading } = useChat();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await sendNewMessage(message);
      setMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  if (!currentConversation) {
    return (
      <div className="chat-window empty">
        <div className="empty-state">
          <h2>Welcome to BavAI</h2>
          <p>
            Start a new conversation to begin chatting with your AI assistant
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="messages-container">
        {currentConversation.messages.map((msg, index) => (
          <Message key={index} message={msg} />
        ))}
        {loading && (
          <div className="message ai-message loading">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form className="message-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message here..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !message.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
