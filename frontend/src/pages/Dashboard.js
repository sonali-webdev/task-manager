import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import "./Dashboard.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const Dashboard = () => {
  const { user, isAdmin } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const taskRes = await axios.get(`${API_URL}/tasks`);
      setTasks(taskRes.data.data);

      const projRes = await axios.get(`${API_URL}/projects`);
      setProjects(projRes.data.data);
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const pendingTasks = tasks.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasks.filter((t) => t.status === "inprogress").length;

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "completed") return false;
    return new Date(t.dueDate) < new Date();
  });

  const recentTasks = tasks.slice(0, 5);

  if (loading)
    return <div className="loading-screen">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="dashboard-header">
        <div>
          <h1>👋 Welcome, {user?.name}!</h1>
          <p>Here is your task overview</p>
        </div>
        {isAdmin && (
          <div className="header-actions">
            <Link to="/projects" className="btn btn-primary">
              + New Project
            </Link>
            <Link to="/tasks" className="btn btn-success">
              + New Task
            </Link>
          </div>
        )}
      </div>

      {error && <div className="error-box">⚠️ {error}</div>}

      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <span className="stat-number">{totalTasks}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-number">{pendingTasks}</span>
            <span className="stat-label">To Do</span>
          </div>
        </div>

        <div className="stat-card inprogress">
          <div className="stat-icon">🔄</div>
          <div className="stat-info">
            <span className="stat-number">{inProgressTasks}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>

        <div className="stat-card completed">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-number">{completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        <div className="stat-card overdue">
          <div className="stat-icon">🚨</div>
          <div className="stat-info">
            <span className="stat-number">{overdueTasks.length}</span>
            <span className="stat-label">Overdue</span>
          </div>
        </div>

        <div className="stat-card projects">
          <div className="stat-icon">📁</div>
          <div className="stat-info">
            <span className="stat-number">{projects.length}</span>
            <span className="stat-label">Projects</span>
          </div>
        </div>
      </div>

      <div className="dashboard-bottom">
        {overdueTasks.length > 0 && (
          <div className="card overdue-section">
            <h2>🚨 Overdue Tasks</h2>
            <ul className="task-mini-list">
              {overdueTasks.map((task) => (
                <li key={task._id} className="task-mini-item overdue">
                  <span className="task-mini-title">{task.title}</span>
                  <span className="task-mini-date">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <h2>📋 Recent Tasks</h2>
            <Link to="/tasks" className="view-all">
              View All →
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet!</p>
              {isAdmin && (
                <Link to="/tasks" className="btn btn-primary">
                  Create First Task
                </Link>
              )}
            </div>
          ) : (
            <ul className="task-mini-list">
              {recentTasks.map((task) => (
                <li key={task._id} className="task-mini-item">
                  <span className="task-mini-title">{task.title}</span>
                  <span className="task-mini-assignee">
                    👤 {task.assignedTo?.name || "Unassigned"}
                  </span>
                  <span className={`status-badge status-${task.status}`}>
                    {task.status}
                  </span>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>📁 Projects</h2>
            <Link to="/projects" className="view-all">
              View All →
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects yet!</p>
              {isAdmin && (
                <Link to="/projects" className="btn btn-primary">
                  Create First Project
                </Link>
              )}
            </div>
          ) : (
            <ul className="project-mini-list">
              {projects.slice(0, 4).map((project) => (
                <li key={project._id} className="project-mini-item">
                  <span className="project-mini-name">📁 {project.name}</span>
                  <span className="project-mini-members">
                    👥 {project.members?.length} members
                  </span>
                  <span className={`status-badge status-${project.status}`}>
                    {project.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
