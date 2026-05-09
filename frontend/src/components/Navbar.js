import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/dashboard">📝 TaskManager</Link>
      </div>

      <div className="navbar-links">
        <Link
          to="/dashboard"
          className={isActive("/dashboard") ? "active" : ""}
        >
          Dashboard
        </Link>

        <Link to="/projects" className={isActive("/projects") ? "active" : ""}>
          Projects
        </Link>

        <Link to="/tasks" className={isActive("/tasks") ? "active" : ""}>
          Tasks
        </Link>
      </div>

      <div className="navbar-user">
        <span className={`role-badge ${isAdmin ? "admin" : "member"}`}>
          {isAdmin ? "Admin" : "Member"}
        </span>

        <span className="user-name">👤 {user?.name}</span>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
