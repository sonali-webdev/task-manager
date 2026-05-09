import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Tasks.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const Tasks = () => {
  const { isAdmin } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [project, setProject] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  // ✅ useCallback fixes the eslint warning
  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch tasks
      const taskRes = await axios.get(`${API_URL}/tasks`);
      setTasks(taskRes.data.data);

      // Fetch projects
      const projRes = await axios.get(`${API_URL}/projects`);
      setProjects(projRes.data.data);

      // Fetch users only if admin
      if (isAdmin) {
        const userRes = await axios.get(`${API_URL}/users`);
        setUsers(userRes.data.data);
      }
    } catch (err) {
      setError("Failed to load data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  // ✅ Now fetchAll is in dependency array — no warning
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ── Reset form ──
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setProject("");
    setAssignedTo("");
    setPriority("medium");
    setDueDate("");
    setEditingTask(null);
    setShowForm(false);
    setError("");
  };

  // ── Fill form for editing ──
  const handleEdit = (task) => {
    setTitle(task.title);
    setDescription(task.description || "");
    setProject(task.project?._id || "");
    setAssignedTo(task.assignedTo?._id || "");
    setPriority(task.priority);
    setDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
    );
    setEditingTask(task);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Create or Update Task ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!project) {
      setError("Please select a project");
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      project,
      assignedTo: assignedTo || null,
      priority,
      dueDate: dueDate || null,
    };

    setSubmitting(true);
    try {
      if (editingTask) {
        const res = await axios.put(
          `${API_URL}/tasks/${editingTask._id}`,
          taskData,
        );
        setTasks(
          tasks.map((t) => (t._id === editingTask._id ? res.data.data : t)),
        );
      } else {
        const res = await axios.post(`${API_URL}/tasks`, taskData);
        setTasks([res.data.data, ...tasks]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Update Status ──
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await axios.put(`${API_URL}/tasks/${taskId}`, {
        status: newStatus,
      });
      setTasks(tasks.map((t) => (t._id === taskId ? res.data.data : t)));
    } catch (err) {
      setError("Failed to update status");
    }
  };

  // ── Delete Task ──
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  // ── Filter Tasks ──
  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "todo") return task.status === "todo";
    if (filter === "inprogress") return task.status === "inprogress";
    if (filter === "completed") return task.status === "completed";
    if (filter === "overdue") {
      return (
        task.dueDate &&
        task.status !== "completed" &&
        new Date(task.dueDate) < new Date()
      );
    }
    return true;
  });

  // ── Check overdue ──
  const isOverdue = (task) => {
    if (!task.dueDate || task.status === "completed") return false;
    return new Date(task.dueDate) < new Date();
  };

  if (loading) return <div className="loading-screen">Loading tasks...</div>;

  return (
    <div className="page">
      {/* ── Header ── */}
      <div className="page-header">
        <h1>📋 Tasks</h1>
        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowForm(!showForm);
            }}
          >
            {showForm && !editingTask ? "Cancel" : "+ New Task"}
          </button>
        )}
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="error-box">
          ⚠️ {error}
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {/* ── Task Form (Admin only) ── */}
      {isAdmin && showForm && (
        <div className="card form-card">
          <h2>{editingTask ? "✏️ Edit Task" : "➕ New Task"}</h2>
          <form onSubmit={handleSubmit} className="task-form-grid">
            {/* Title */}
            <div className="form-group full-width">
              <label>Task Title *</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="form-group full-width">
              <label>Description (optional)</label>
              <textarea
                placeholder="Add more details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Project */}
            <div className="form-group">
              <label>Project *</label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Assign To */}
            <div className="form-group">
              <label>Assign To</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="form-group">
              <label>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="form-group">
              <label>Due Date (optional)</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {/* Buttons */}
            <div className="form-buttons full-width">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting
                  ? "Saving..."
                  : editingTask
                    ? "Save Changes"
                    : "Create Task"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Filter Buttons ── */}
      <div className="filter-bar">
        {["all", "todo", "inprogress", "completed", "overdue"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" && "All"}
            {f === "todo" && "⏳ Todo"}
            {f === "inprogress" && "🔄 In Progress"}
            {f === "completed" && "✅ Completed"}
            {f === "overdue" && "🚨 Overdue"}
          </button>
        ))}
      </div>

      {/* ── Tasks List ── */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <p>No {filter !== "all" ? filter : ""} tasks found!</p>
          {isAdmin && filter === "all" && (
            <p>Click "+ New Task" to create one</p>
          )}
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task) => (
            <div
              key={task._id}
              className={`task-card 
                ${isOverdue(task) ? "overdue" : ""} 
                ${task.status === "completed" ? "done" : ""}`}
            >
              {/* Left — Info */}
              <div className="task-info">
                <div className="task-top">
                  <h3
                    className={
                      task.status === "completed" ? "strikethrough" : ""
                    }
                  >
                    {task.title}
                  </h3>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                  {isOverdue(task) && (
                    <span className="overdue-tag">🚨 Overdue</span>
                  )}
                </div>

                {task.description && (
                  <p className="task-desc">{task.description}</p>
                )}

                <div className="task-meta">
                  <span>📁 {task.project?.name || "No Project"}</span>
                  <span>👤 {task.assignedTo?.name || "Unassigned"}</span>
                  {task.dueDate && (
                    <span className={isOverdue(task) ? "text-red" : ""}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Right — Status + Actions */}
              <div className="task-right">
                <select
                  className={`status-select status-${task.status}`}
                  value={task.status}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                >
                  <option value="todo">⏳ Todo</option>
                  <option value="inprogress">🔄 In Progress</option>
                  <option value="completed">✅ Completed</option>
                </select>

                {isAdmin && (
                  <div className="task-actions">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEdit(task)}
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(task._id)}
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
