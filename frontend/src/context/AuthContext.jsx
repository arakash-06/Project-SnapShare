import { createContext, useContext, useEffect, useState } from "react";
import {
  login as loginApi,
  getProfile,
  getStoredUser,
  getStoredToken,
  saveSession,
  logout as logoutApi,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = getStoredToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await getProfile();
        if (res.data?.success) {
          setUser(res.data.user);
          localStorage.setItem("snapshare_user", JSON.stringify(res.data.user));
        }
      } catch {
        logoutApi();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const login = async (email, password) => {
    const res = await loginApi({ email, password });
    if (res.data?.success) {
      saveSession(res.data.token, res.data.user);
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = () => {
    logoutApi();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export default AuthContext;
