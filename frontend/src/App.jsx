
import { useState, useEffect } from "react";
import Auth from "./Auth";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} from "./api/taskApi";

import "./App.css";

function App() {

  const initialForm = {
    title: "",
    description: "",
    priority: "Medium",
    status: "pending",
    dueDate: ""
  };

  // Task states
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  // Authentication states
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );
  const filteredTasks = tasks.filter((task) => {

    const matchesSearch = task.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
        statusFilter === "All" ||
        task.status === statusFilter;

    return matchesSearch && matchesStatus;
});

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Login / Signup successful
  const handleAuthSuccess = (newToken, userData) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setTasks([]);
    setForm(initialForm);
    setEditingId(null);
    setError("");
  };

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await getTasks();

      setTasks(response.data.tasks || []);
      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load tasks. Check your backend."
      );

    } finally {
      setLoading(false);
    }
  };

  // Fetch tasks after login
  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };

  // Add or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const taskData = {
        ...form,
        dueDate: form.dueDate || undefined
      };

      if (editingId) {
        await updateTask(editingId, taskData);
      } else {
        await createTask(taskData);
      }

      setForm(initialForm);
      setEditingId(null);

      await fetchTasks();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong."
      );
    }
  };

  // Edit task
  const handleEdit = (task) => {
    setEditingId(task._id);

    setForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "Medium",
      status: task.status || "pending",
      dueDate: task.dueDate
        ? task.dueDate.slice(0, 10)
        : ""
    });

    document.getElementById("task-form")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  // Update status
  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateTask(id, { status: newStatus });

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === id
            ? { ...task, status: newStatus }
            : task
        )
      );

      setError("");

    } catch (err) {
      setError("Unable to update status.");
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      await deleteTask(id);

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }

    } catch (err) {
      setError("Unable to delete task.");
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Task statistics
  const completedCount = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const pendingCount = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "in progress"
  ).length;

  // Show Login / Signup if user is not logged in
  if (!token) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  // Main dashboard
  return (
    <div className="app">

      <header className="header">

        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>TaskFlow</span>
        </div>

        <div className="header-right">
    <span className="welcome-user">
        Welcome, {user?.name}
    </span>

    <button className="logout-btn" onClick={handleLogout}>
        Logout
    </button>
</div>

      </header>

      <main className="container">

        <section className="welcome">
          <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1>My Tasks</h1>
          <p className="subtitle">
            Organize your work and keep track of everything.
          </p>
        </section>

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="stat-card">
            <span>In Progress</span>
            <h2>{inProgressCount}</h2>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>

        </section>
        {/* //search filter ui  */}
        
<div className="task-filters">
<button
    onClick={() => {
        setSearchTerm("");
        setStatusFilter("All");
    }}
>
    Clear Filters
</button>
    <input
        type="text"
        placeholder="Search tasks..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
    />

    <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
    >
        <option value="All">All Status</option>
        <option value="pending">Pending</option>
        <option value="in progress">In Progress</option>
        <option value="completed">Completed</option>
    </select>

</div>

        {/* Tasks Table */}
        <section className="tasks-section">

          <div className="section-heading">
            <div>
              <p className="eyebrow">TASK OVERVIEW</p>
              <h2>All Tasks</h2>
            </div>

            <span className="task-count">
              {tasks.length} tasks
            </span>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          {loading ? (
            <p className="empty-message">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Add your first task using the form below.</p>
            </div>
          ) : (

            <div className="table-wrapper">

              <table className="task-table">

                <thead>
                  <tr>
                    <th>Task Title</th>
                    <th>Description</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.length === 0 ? (
    <tr>
        <td colSpan="6" className="no-tasks">
            No tasks found. Try changing your search or filters.
        </td>
    </tr>
) : (

                 filteredTasks.map((task) => (

                    <tr key={task._id}>

                      <td className="task-title">
                        {task.title}
                      </td>

                      <td className="description-cell">
                        {task.description || "—"}
                      </td>

                      <td>
                        <span
                          className={`priority ${task.priority?.toLowerCase()}`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <select
                          className={`status-select ${(task.status || "pending").replace(" ", "-")}`}
                          value={task.status || "pending"}
                          onChange={(e) =>
                            handleStatusChange(
                              task._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="in progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>

                      <td>
                        <div className="action-buttons">

                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(task)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(task._id)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))

                )}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* Add Task Form */}
        <section className="form-section" id="task-form">

          <div className="section-heading">
            <div>
              <p className="eyebrow">
                {editingId ? "EDIT TASK" : "CREATE NEW"}
              </p>

              <h2>
                {editingId ? "Update Task" : "Add New Task"}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="task-form">

            <div className="form-group">
              <label>Task Title *</label>

              <input
                type="text"
                name="title"
                placeholder="Enter task title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                placeholder="Enter task description"
                value={form.description}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-row">

              <div className="form-group">
                <label>Priority</label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="pending">Pending</option>
                  <option value="in progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Due Date</label>

                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </div>

            </div>

            <div className="form-actions">

              <button type="submit" className="primary-btn">
                {editingId ? "Save Changes" : "+ Add Task"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

      </main>

      <footer>
        TaskFlow — Stay focused. Get things done.
      </footer>

    </div>
  );
}

export default App;
