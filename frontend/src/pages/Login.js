import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import "./auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(location.state?.message || "");
  const [messageType, setMessageType] = useState(
    location.state?.message ? "success" : "info"
  );
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("info");

    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, data);

      login(res.data);
      setMessageType("success");
      setMessage(res.data.message || "Login successful");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setMessage(err.response?.data?.error || "Invalid credentials");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box auth-box-wide">
        <p className="auth-eyebrow">Trading Platform</p>
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Email"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
          />

          <input
            type="password"
            placeholder="Password"
            value={data.password}
            onChange={(e) => setData({ ...data, password: e.target.value })}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Login"}
          </button>
        </form>

        {message && <p className={`auth-message ${messageType}`}>{message}</p>}

        <p className="auth-switch">
          Need an account?{" "}
          <Link to="/signup">
            Create one here
          </Link>
        </p>
      </div>
    </div>
  );
}
