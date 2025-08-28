// App.js
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import Header from "./components/Layout/Header";
import ConversationList from "./components/Chat/ConversationList";
import ChatWindow from "./components/Chat/ChatWindow";
import "./App.css";

function AuthContainer() {
  return (
    <div className="auth-container">
      <div className="auth-tabs">
        <button
          className="auth-tab active"
          onClick={() => (window.location.href = "/login")}
        >
          Login
        </button>
        <button
          className="auth-tab"
          onClick={() => (window.location.href = "/register")}
        >
          Register
        </button>
      </div>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

function AppContent() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Router>
        <AuthContainer />
      </Router>
    );
  }

  return (
    <ChatProvider>
      <Router>
        <div className="app">
          <Header />
          <div className="main-content">
            <div className="sidebar">
              <ConversationList />
            </div>
            <ChatWindow />
          </div>
        </div>
      </Router>
    </ChatProvider>
  );
}

function App() {
  return (
    <div className="App">
      <AppContent />
    </div>
  );
}

export default App;
