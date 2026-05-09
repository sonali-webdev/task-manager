import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      const parsedUser = JSON.parse(savedUser);
      console.log("Loaded user from storage:", parsedUser); // ← check this

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      setUser(parsedUser);
    }
    setLoading(false);
  }, []);

  const signup = async (name, email, password, role) => {
    try {
      console.log("Signing up with role:", role);

      const response = await axios.post(
        `${API_URL}/auth/signup`,
        { name, email, password, role },
        { headers: { "Content-Type": "application/json" } },
      );

      const { token, user } = response.data;
      console.log("Signup response user:", user); // ← check role here

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      setUser(user);

      console.log("User state set to:", user);
      return { success: true };
    } catch (error) {
      console.log("Signup error:", error.response?.data);
      return {
        success: false,
        message: error.response?.data?.message || "Signup failed",
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/login`,
        { email, password },
        { headers: { "Content-Type": "application/json" } },
      );

      const { token, user } = response.data;
      console.log("Login response user:", user); // ← check role here

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      setUser(user);

      console.log("User state set to:", user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete axios.defaults.headers.common["Authorization"];
    setUser(null);
  };

  const isAdmin = user?.role === "admin";

  console.log("Current user:", user?.name, "isAdmin:", isAdmin);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
