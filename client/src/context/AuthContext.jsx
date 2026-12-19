
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { io } from "socket.io-client";
import { apiRequest, getToken, setToken } from "../lib/api";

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

    try {
      const data = await apiRequest("/auth/me");
      setUser(data.user);
      connectSocket(token);
    } catch {
      setToken(null);
      setUser(null);
      disconnectSocket();
    } finally {
      setLoading(false);
    }
  }, [connectSocket, disconnectSocket]);

  useEffect(() => {
    refreshUser();

    return () => {
      disconnectSocket();
    };
  }, [refreshUser, disconnectSocket]);

  const applyAuthSession = (data) => {
    if (!data?.token || !data?.user) {
      throw new Error("Invalid authentication response from server.");
    }

    setToken(data.token);
    setUser(data.user);

    disconnectSocket();
    connectSocket(data.token);

    return data.user;
  };

  const login = async (email, password, adminOnly = false) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, adminOnly }),
    });

    return applyAuthSession(data);
  };

  // Firebase Google ID token -> BlinkMeet backend -> MongoDB -> BlinkMeet JWT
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

  const sendSignupCode = async (
    name,
    email,
    password,
    country,
    city
  ) => {
    return apiRequest("/auth/register/send-code", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
        country,
        city,
      }),
    });
  };

  const register = async (
    name,
    email,
    password,
    country,
    city,
    verificationCode
  ) => {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
        country,
        city,
        verificationCode,
      }),
    });

    return applyAuthSession(data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    disconnectSocket();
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
