import React, { createContext, useState, useContext, useEffect } from "react";
import { loginUser, registerUser, getMe } from "../services/auth";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      getMe(token)
        .then((userData) => {
          setUser(userData);
          setLoading(false);
        })
        .catch((err) => {
          localStorage.removeItem("token");
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      setError("");
      const response = await loginUser(email, password);
      setUser(response.user);
      localStorage.setItem("token", response.token);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      throw err;
    }
  };

  const register = async (username, email, password) => {
    try {
      setError("");
      const response = await registerUser(username, email, password);
      setUser(response.user);
      localStorage.setItem("token", response.token);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  const value = {
    user,
    login,
    register,
    logout,
    error,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
