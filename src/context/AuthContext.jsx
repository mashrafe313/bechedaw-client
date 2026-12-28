"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authClient, betterAuthEnabled } from "@/lib/auth-client";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

// Documented test accounts (README). With BetterAuth enabled they are
// registered once on the live site and their roles seeded on the server.
export const TEST_ACCOUNTS = [
  { name: "Admin", email: "admin@bechedaw.com", password: "Admin@123", role: "admin", image: "https://ui-avatars.com/api/?name=Admin&background=059669&color=fff&size=150" },
  { name: "Demo Seller", email: "seller@bechedaw.com", password: "Seller@123", role: "seller", sellerStatus: "approved", businessName: "Demo Seller Store", image: "https://ui-avatars.com/api/?name=Demo+Seller&background=059669&color=fff&size=150" },
  { name: "Demo User", email: "user@bechedaw.com", password: "User@123", role: "user", image: "https://ui-avatars.com/api/?name=Demo+User&background=059669&color=fff&size=150" },
];

async function mintApiToken(user) {
  try {
    if (betterAuthEnabled) {
      const res = await fetch("/api/token", { method: "POST" });
      if (res.ok) {
        const assertion = await res.json();
        const { data } = await api.post("/api/auth/token", assertion);
        return data;
      }
    }
    const { data } = await api.post("/api/auth/token", {
      email: user.email,
      name: user.name,
      role: user.role,
      sellerStatus: user.sellerStatus,
    });
    return data;
  } catch {
    return null; // API may be waking up; protected actions will surface errors
  }
}

function readDemoUsers() {
  try { return JSON.parse(localStorage.getItem("bch-users") || "[]"); } catch { return []; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (betterAuthEnabled) {
          const { data } = await authClient.getSession();
          if (data?.user) {
            const profile = await mintApiToken(data.user);
            setUser(
              profile || {
                name: data.user.name,
                email: data.user.email,
                image: data.user.image,
                role: data.user.role || "user",
                sellerStatus: data.user.sellerStatus || null,
                wishlist: [],
              }
            );
          }
        } else {
          const saved = localStorage.getItem("bch-user");
          if (saved) {
            const u = JSON.parse(saved);
            setUser(u);
            await mintApiToken(u);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistDemo = (u) => {
    localStorage.setItem("bch-user", JSON.stringify(u));
    setUser(u);
  };

  const register = useCallback(async ({ name, email, photo, password, role, businessName }) => {
    const sellerStatus = role === "seller" ? "pending" : undefined;
    if (betterAuthEnabled) {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: photo || undefined,
        role,
        sellerStatus,
        businessName: businessName || undefined,
      });
      if (error) throw new Error(error.message || "Registration failed");
      return;
    }
    const users = readDemoUsers();
    if (users.some((u) => u.email === email) || TEST_ACCOUNTS.some((u) => u.email === email)) {
      throw new Error("An account with this email already exists. Please log in.");
    }
    users.push({ name, email, image: photo, password, role, sellerStatus, businessName, wishlist: [] });
    localStorage.setItem("bch-users", JSON.stringify(users));
  }, []);

  const login = useCallback(async ({ email, password }) => {
    if (betterAuthEnabled) {
      const { data, error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message || "Invalid email or password");
      const profile = await mintApiToken(data.user);
      const u = profile || {
        name: data.user.name,
        email: data.user.email,
        image: data.user.image,
        role: data.user.role || "user",
        sellerStatus: data.user.sellerStatus || null,
        wishlist: [],
      };
      setUser(u);
      return u;
    }
    const match =
      TEST_ACCOUNTS.find((u) => u.email === email && u.password === password) ||
      readDemoUsers().find((u) => u.email === email && u.password === password);
    if (!match) throw new Error("Invalid email or password");
    const u = { ...match, wishlist: match.wishlist || [] };
    delete u.password;
    persistDemo(u);
    const profile = await mintApiToken(u);
    if (profile) setUser(profile);
    return profile || u;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (betterAuthEnabled) {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
      if (error) throw new Error(error.message || "Google sign-in failed");
      return null;
    }
    const u = { name: "Demo User", email: "user@bechedaw.com", role: "user", image: "https://ui-avatars.com/api/?name=Demo+User&background=059669&color=fff&size=150", wishlist: [] };
    persistDemo(u);
    await mintApiToken(u);
    return u;
  }, []);

  const updateProfile = useCallback(async (fields) => {
    const { data } = await api.patch("/api/auth/profile", fields);
    if (betterAuthEnabled && (fields.name || fields.image)) {
      try {
        await authClient.updateUser({ name: fields.name, image: fields.image });
      } catch { /* server profile is the source of truth for the UI */ }
    }
    setUser(data);
    if (!betterAuthEnabled) localStorage.setItem("bch-user", JSON.stringify(data));
    return data;
  }, []);

  const logout = useCallback(async () => {
    try { if (betterAuthEnabled) await authClient.signOut(); } catch { /* ignore */ }
    try { await api.post("/api/auth/logout"); } catch { /* ignore */ }
    localStorage.removeItem("bch-user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, register, login, loginWithGoogle, updateProfile, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function dashboardPath(user) {
  if (!user) return "/login";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}
