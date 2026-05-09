import React, { useState } from "react";

function TaskList({ tasks, onToggleComplete, onEdit, onDelete }) {
  const [filter, setFilter] = useState("all");

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isOverdue = (dateString, completed) => {
    if (!dateString || completed) return false;
    return new Date(dateString) < new Date();
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "high":
        return "priority-high";
      case "low":
        return "priority-low";
      default:
        return "priority-medium";
    }
  };

  return (
    <div className="tasklist-container">
      <div className="filter-bar">
        <span>Filter: </span>
        {["all", "pending", "completed"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <p>🎉 No {filter !== "all" ? filter : ""} tasks found!</p>
          {filter === "all" && <p>Add a task above to get started.</p>}
        </div>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <li
              key={task._id}
              className={`task-card ${task.completed ? "completed" : ""}`}
            >
              <div className="task-left">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleComplete(task)}
                  className="task-checkbox"
                />

                <div className="task-content">
                  <h3
                    className={`task-title ${task.completed ? "strikethrough" : ""}`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}

                  <div className="task-meta">
                    <span
                      className={`priority-badge ${getPriorityClass(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span
                        className={`due-date ${
                          isOverdue(task.dueDate, task.completed)
                            ? "overdue"
                            : ""
                        }`}
                      >
                        📅 {formatDate(task.dueDate)}
                        {isOverdue(task.dueDate, task.completed) &&
                          " (Overdue)"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="task-actions">
                <button
                  className="btn btn-edit"
                  onClick={() => onEdit(task)}
                  title="Edit task"
                >
                  ✏️
                </button>
                <button
                  className="btn btn-delete"
                  onClick={() => onDelete(task._id)}
                  title="Delete task"
                >
                  🗑️
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TaskList;
