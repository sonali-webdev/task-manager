import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const Projects = () => {
  const { isAdmin } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("member");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/projects`);
      setProjects(res.data.data);
    } catch (err) {
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(`${API_URL}/projects`, {
        name: name.trim(),
        description: description.trim(),
      });
      setProjects([res.data.data, ...projects]);
      setName("");
      setDescription("");
      setShowForm(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMember = async (e, projectId) => {
    e.preventDefault();
    if (!memberEmail.trim()) {
      setError("Email is required");
      return;
    }

    try {
      await axios.post(`${API_URL}/projects/${projectId}/members`, {
        email: memberEmail.trim(),
        role: memberRole,
      });
      setMemberEmail("");
      setShowMemberForm(null);
      fetchProjects();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await axios.delete(`${API_URL}/projects/${id}`);
      setProjects(projects.filter((p) => p._id !== id));
    } catch (err) {
      setError("Failed to delete project");
    }
  };

  if (loading) return <div className="loading-screen">Loading projects...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>📁 Projects</h1>
        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ New Project"}
          </button>
        )}
      </div>

      {error && (
        <div className="error-box">
          ⚠️ {error}
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {isAdmin && showForm && (
        <div className="card form-card">
          <h2>Create New Project</h2>
          <form onSubmit={handleCreateProject} className="project-form">
            <div className="form-group">
              <label>Project Name *</label>
              <input
                type="text"
                placeholder="Enter project name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Description (optional)</label>
              <textarea
                placeholder="Describe the project..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="form-buttons">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create Project"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <p>📁 No projects found</p>
          {isAdmin && <p>Click "New Project" to create one!</p>}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project._id} className="project-card">
              {/* Project Header */}
              <div className="project-card-header">
                <h3>📁 {project.name}</h3>
                <span className={`status-badge status-${project.status}`}>
                  {project.status}
                </span>
              </div>

              {project.description && (
                <p className="project-desc">{project.description}</p>
              )}

              <p className="project-meta">
                👑 Created by: {project.createdBy?.name}
              </p>

              <div className="members-section">
                <h4>👥 Members ({project.members?.length})</h4>
                <ul className="members-list">
                  {project.members?.map((m, i) => (
                    <li key={i} className="member-item">
                      <span className="member-avatar">
                        {m.user?.name?.charAt(0).toUpperCase()}
                      </span>
                      <span className="member-name">{m.user?.name}</span>
                      <span className={`role-badge-small ${m.role}`}>
                        {m.role}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {isAdmin && showMemberForm === project._id && (
                <form
                  onSubmit={(e) => handleAddMember(e, project._id)}
                  className="add-member-form"
                >
                  <input
                    type="email"
                    placeholder="Member email address"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                  />
                  <select
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <div className="form-buttons">
                    <button type="submit" className="btn btn-success">
                      Add
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowMemberForm(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Admin Actions */}
              {isAdmin && (
                <div className="project-actions">
                  <button
                    className="btn btn-success"
                    onClick={() =>
                      setShowMemberForm(
                        showMemberForm === project._id ? null : project._id,
                      )
                    }
                  >
                    + Add Member
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(project._id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
