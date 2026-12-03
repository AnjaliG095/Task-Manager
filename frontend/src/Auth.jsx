
import { useState } from "react";
import { loginUser, signupUser } from "./api/authApi";
import "./Auth.css";

function Auth({ onAuthSuccess }) {

    const [isLogin, setIsLogin] = useState(true);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = isLogin
                ? await loginUser({
                    email: form.email,
                    password: form.password
                })
                : await signupUser(form);

            const { token, user } = response.data;

            onAuthSuccess(token, user);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>TaskFlow</h1>

                <p className="auth-subtitle">
                    Manage your work, one task at a time.
                </p>

                <h2>
                    {isLogin ? "Welcome Back!" : "Create Account"}
                </h2>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <input
                            type="text"
                            name="name"
                            placeholder="Your Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={6}
                    />

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>

                </form>

                <p className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <span
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError("");
                        }}
                    >
                        {isLogin ? " Sign Up" : " Login"}
                    </span>
                </p>

            </div>
        </div>
    );
}

export default Auth;
