
import axios from "axios";

const AUTH_API = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/auth`
});

// Signup API
export const signupUser = (userData) => {
    return AUTH_API.post("/signup", userData);
};

// Login API
export const loginUser = (userData) => {
    return AUTH_API.post("/login", userData);
};
