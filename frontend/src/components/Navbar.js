import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ setCurrency }) {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="navbar">
      <Link to="/" className="brand">
        CryptoTrack
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/feedback">Feedback</Link>

        <select onChange={(e) => setCurrency(e.target.value)} defaultValue="usd">
          <option value="usd">USD</option>
          <option value="inr">INR</option>
        </select>

        {isAuthenticated ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <span className="nav-user-chip">
              {user?.username}
            </span>
            <button type="button" className="nav-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="nav-button nav-signup">
              Signup
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
