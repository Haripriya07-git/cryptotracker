import { Link } from "react-router-dom";

export default function Navbar({ setCurrency }) {
  return (
    <div style={{
      width: "1200px",
      margin: "auto",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 0"
    }}>
      <h2 style={{color:"#FFD700", fontWeight:"800"}}>CryptoTrack</h2>

      <div>
        {/* ✅ NEW DROPDOWN ADDED */}
        <select
          onChange={(e) => setCurrency(e.target.value)}
          style={{
            marginRight: "30px",
            padding: "5px",
            borderRadius: "5px"
          }}
        >
          <option value="usd">USD</option>
          <option value="inr">INR</option>
        </select>

        <Link to="/" style={{color:"white", marginRight:"30px"}}>Home</Link>
        <Link to="/login" style={{color:"white", marginRight:"30px"}}>Login</Link>
        
        <Link to="/signup">
          <button style={{
            background:"#FFD700",
            border:"none",
            padding:"10px 20px",
            borderRadius:"5px",
            fontWeight:"600"
          }}>
            Signup
          </button>
        </Link>
      </div>
    </div>
  );
}