import React, { useState, useEffect } from "react";

function TaskForm({ onAdd, onUpdate, onCancel, editingTask }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || "");
      setPriority(editingTask.priority || "medium");

      setDueDate(
        editingTask.dueDate
          ? new Date(editingTask.dueDate).toISOString().split("T")[0]
          : "",
      );
    } else {
      clearForm();
    }
  }, [editingTask]);

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setFormError("Title is required!");
      return;
    }

    setFormError("");
    setSubmitting(true);

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
    };

    let result;

    if (editingTask) {
      result = await onUpdate(editingTask._id, taskData);
    } else {
      result = await onAdd(taskData);
    }

    setSubmitting(false);

    if (result?.success && !editingTask) {
      clearForm();
    }
  };

  const handleCancel = () => {
    clearForm();
    onCancel();
  };

  return (
    <div className="form-container">
      <h2>{editingTask ? "✏️ Edit Task" : "➕ Add New Task"}</h2>

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Task Title *</label>
          <input
            id="title"
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={formError ? "input-error" : ""}
          />
          {formError && <span className="error-text">{formError}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            placeholder="Add more details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">Due Date (optional)</label>
            <input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-buttons">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "Saving..."
              : editingTask
                ? "Save Changes"
                : "Add Task"}
          </button>

          {editingTask && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
