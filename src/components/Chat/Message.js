import React from "react";
import "./Chat.css";

const Message = ({ message }) => {
  return (
    <div
      className={`message ${message.isUser ? "user-message" : "ai-message"}`}
    >
      <div className="message-content">{message.text}</div>
    </div>
  );
};

export default Message;
