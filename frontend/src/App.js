import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useState } from "react";
import "./index.css";
import Navbar from "./components/Navbar";
import ProtectedRoute, { PublicRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Feedback from "./pages/Feedback";

function App() {
  const [currency, setCurrency] = useState("usd");

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar setCurrency={setCurrency} />

          <Routes>
            <Route path="/" element={<Home currency={currency} />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
