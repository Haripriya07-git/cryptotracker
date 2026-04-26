import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "./auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!data.username || !data.email || !data.password) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setMessageType("info");
      const payload = {
        username: data.username,
        email: data.email,
        password: data.password,
      };
      const res = await axios.post(`${API_BASE_URL}/api/auth/signup`, payload);
      setMessageType("success");
      setMessage(
        res.data.message ||
          "Signup successful. Please log in to open your dashboard."
      );
      navigate("/login", {
        replace: true,
        state: {
          message:
            res.data.message ||
            "Signup successful. Please log in to open your dashboard.",
        },
      });
    } catch (err) {
      setMessage(err.response?.data?.error || err.message || "Signup failed");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box auth-box-wide">
        <p className="auth-eyebrow">Trading Platform</p>
        <h2>Create Account</h2>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Username"
            value={data.username}
            onChange={(e) => setData({ ...data, username: e.target.value })}
          />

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
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {message && <p className={`auth-message ${messageType}`}>{message}</p>}

        <p className="auth-switch">
          Already registered?{" "}
          <Link to="/login">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
