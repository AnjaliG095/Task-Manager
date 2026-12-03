
import axios from "axios";

const API = axios.create({
     baseURL: `${import.meta.env.VITE_API_URL}/tasks`
});

// Automatically attach login token
API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Get all tasks
export const getTasks = () => API.get("/");

// Create task
export const createTask = (taskData) => API.post("/", taskData);

// Update task
export const updateTask = (id, taskData) =>
    API.put(`/${id}`, taskData);

// Delete task
export const deleteTask = (id) => API.delete(`/${id}`);
