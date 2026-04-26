import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { getAuthHeader } from "../utils/auth";
import "./info-pages.css";

export default function Feedback() {
  const { token, user } = useAuth();
  const [form, setForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    phoneNumber: "",
    message: "",
  });
  const [status, setStatus] = useState("");

  useEffect(() => {
    setForm((current) => ({
      ...current,
      username: user?.username || current.username,
      email: user?.email || current.email,
    }));
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/data/feedback`,
        form,
        token ? { headers: getAuthHeader(token) } : undefined
      );

      setStatus(res.data.message || "Feedback saved");
      setForm((current) => ({
        ...current,
        phoneNumber: "",
        message: "",
      }));
    } catch (err) {
      setStatus(err.response?.data?.error || "Unable to save feedback");
    }
  };

  return (
    <div className="info-page">
      <div className="info-hero feedback-hero">
        <p className="info-kicker">Feedback</p>
        <h1>Feedback</h1>
      </div>

      <section className="info-panel feedback-panel">
        <form className="feedback-page-form" onSubmit={handleSubmit}>
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm((current) => ({ ...current, username: e.target.value }))
            }
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm((current) => ({ ...current, email: e.target.value }))
            }
          />
          <input
            placeholder="Phone number"
            value={form.phoneNumber}
            onChange={(e) =>
              setForm((current) => ({
                ...current,
                phoneNumber: e.target.value,
              }))
            }
          />
          <textarea
            placeholder="Write your feedback"
            rows="6"
            value={form.message}
            onChange={(e) =>
              setForm((current) => ({ ...current, message: e.target.value }))
            }
          />
          <button type="submit">Submit Feedback</button>
        </form>

        {status && <p className="info-note">{status}</p>}
      </section>
    </div>
  );
}
