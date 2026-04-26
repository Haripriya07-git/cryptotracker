import { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  token: "token",
  role: "role",
  username: "username",
  email: "email",
};

const readStoredSession = () => {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const role = localStorage.getItem(STORAGE_KEYS.role);
  const username = localStorage.getItem(STORAGE_KEYS.username);
  const email = localStorage.getItem(STORAGE_KEYS.email);

  return {
    token,
    user: token
      ? {
          username: username || "",
          role: role || "user",
          email: email || "",
        }
      : null,
  };
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const [hydrating, setHydrating] = useState(Boolean(localStorage.getItem("token")));

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.token);

    if (!token) {
      setHydrating(false);
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const { user } = res.data;
        localStorage.setItem(STORAGE_KEYS.role, user.role);
        localStorage.setItem(STORAGE_KEYS.username, user.username);
        localStorage.setItem(STORAGE_KEYS.email, user.email);
        setSession({ token, user });
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem(STORAGE_KEYS.role);
        localStorage.removeItem(STORAGE_KEYS.username);
        localStorage.removeItem(STORAGE_KEYS.email);
        setSession({ token: null, user: null });
      })
      .finally(() => setHydrating(false));
  }, []);

  const login = (payload) => {
    localStorage.setItem(STORAGE_KEYS.token, payload.token);
    localStorage.setItem(STORAGE_KEYS.role, payload.user.role);
    localStorage.setItem(STORAGE_KEYS.username, payload.user.username);
    localStorage.setItem(STORAGE_KEYS.email, payload.user.email);
    setSession({
      token: payload.token,
      user: payload.user,
    });
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.role);
    localStorage.removeItem(STORAGE_KEYS.username);
    localStorage.removeItem(STORAGE_KEYS.email);
    setSession({ token: null, user: null });
  };

  const value = useMemo(
    () => ({
      token: session.token,
      user: session.user,
      role: session.user?.role || null,
      isAuthenticated: Boolean(session.token),
      hydrating,
      login,
      logout,
    }),
    [hydrating, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
