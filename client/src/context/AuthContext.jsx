
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { io } from "socket.io-client";

import { apiRequest, getToken, setToken } from "../lib/api";
import { auth, signOut } from "../config/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [onlineCount, setOnlineCount] = useState(0);

  const connectSocket = useCallback((token) => {
    if (!token) return null;

    const s = io({
      auth: { token },
      transports: ["websocket", "polling"],
    });

    s.on("presence:count", (payload) => {
      if (typeof payload?.onlineCount === "number") {
        setOnlineCount(payload.onlineCount);
      }
    });

    s.on("account:deleted", () => {
      setToken(null);
      setUser(null);
      s.disconnect();
      setSocket(null);
    });

    setSocket(s);
    return s;
  }, []);

  const disconnectSocket = useCallback(() => {
    setSocket((prev) => {
      if (prev) prev.disconnect();
      return null;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Try a few times, for example while the server is restarting.
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      try {
        const data = await apiRequest("/auth/me");
        setUser(data.user);
        connectSocket(token);
        break;
      } catch (error) {
        // Log out only if the server says this session is not valid.
        if (error.status === 401 || error.status === 403) {
          setToken(null);
          setUser(null);
          disconnectSocket();
          break;
        }
        // Server or network problem: keep the token and try again.
        if (attempt < 5) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
    }
    setLoading(false);
  }, [connectSocket, disconnectSocket]);

  useEffect(() => {
    refreshUser();

    return () => {
      disconnectSocket();
    };
  }, [refreshUser, disconnectSocket]);

  const applyAuthSession = (data, remember = true) => {
    if (!data?.token || !data?.user) {
      throw new Error("Invalid authentication response from server.");
    }

    setToken(data.token, remember);
    setUser(data.user);

    disconnectSocket();
    connectSocket(data.token);

    return data.user;
  };

  // Email/password login and admin login.
  const login = async (email, password, remember = true, adminOnly = false) => {
    const cleanEmail = String(email || "").trim().toLowerCase();

    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: cleanEmail,
        password,
        adminOnly,
      }),
    });

    return applyAuthSession(data, remember);
  };

  // Google authentication remains unchanged.
  const loginWithGoogle = async (credential) => {
    if (!credential || typeof credential !== "string") {
      throw new Error("Firebase authentication token is missing.");
    }

    try {
      const data = await apiRequest("/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential }),
      });

      return applyAuthSession(data);
    } catch (error) {
      console.error("BlinkMeet Google authentication failed:", {
        status: error.status,
        message: error.message,
        response: error.data,
      });

      throw error;
    }
  };

  // Send a 6-digit OTP to the user's email.
  const sendSignupCode = async (
    name,
    email,
    password,
    country,
    city
  ) => {
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter a valid email address.");
    }

    const data = await apiRequest("/auth/register/send-code", {
      method: "POST",
      body: JSON.stringify({
        name,
        email: cleanEmail,
        password,
        country,
        city,
      }),
    });

    return data;
  };

  // Verify the 6-digit OTP and create the BlinkMeet account.
  const register = async (
    name,
    email,
    password,
    country,
    city,
    verificationCode
  ) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanCode = String(verificationCode || "").trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      throw new Error("Please enter the valid 6-digit verification code.");
    }

    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email: cleanEmail,
        password,
        country,
        city,
        verificationCode: cleanCode,
      }),
    });

    return applyAuthSession(data);
  };

  const logout = async () => {
    // Record the logout while the token is still available.
    apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    setToken(null);
    setUser(null);
    disconnectSocket();

    try {
      await signOut(auth);
    } catch (error) {
      console.error("Firebase logout failed:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        socket,
        onlineCount,
        login,
        loginWithGoogle,
        sendSignupCode,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
