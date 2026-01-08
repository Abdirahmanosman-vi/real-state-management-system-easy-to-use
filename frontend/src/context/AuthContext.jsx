import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/axios";
import { getSocket } from "../api/socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data.user);
      // join socket rooms
      const s = getSocket();
      s.emit("join", { userId: data.user.id, role: data.user.role });
    } catch {
      setUser(null);
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
    } finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  const value = useMemo(() => ({
    user, loading,
    async login({ email, password, remember }) {
      const { data } = await api.post("/api/auth/login", { email, password });
      if (remember) localStorage.setItem("token", data.token);
      else sessionStorage.setItem("token", data.token);
      setUser(data.user);
      const s = getSocket();
      s.emit("join", { userId: data.user.id, role: data.user.role });
      return data.user;
    },
    logout() {
      setUser(null);
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
    },
    async register(payload, remember=true) {
      const { data } = await api.post("/api/auth/register", payload);
      if (remember) localStorage.setItem("token", data.token);
      else sessionStorage.setItem("token", data.token);
      setUser(data.user);
      const s = getSocket();
      s.emit("join", { userId: data.user.id, role: data.user.role });
      return data.user;
    },
    async updateProfile(payload) {
      const { data } = await api.put("/api/auth/profile", payload);
      setUser(data.user);
      return data.user;
    },
    async changePassword(payload) {
      await api.put("/api/auth/change-password", payload);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(){ return useContext(AuthContext); }
