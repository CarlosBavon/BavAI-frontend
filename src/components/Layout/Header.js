import React from "react";
import { useAuth } from "../../context/AuthContext";
import "./Layout.css";

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-content">
        <h1>BavAI</h1>
        <div className="user-menu">
          <span>Welcome, {user?.username}</span>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
