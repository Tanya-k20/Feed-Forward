import { createContext, useContext, useState } from "react";
import * as api from "../services/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => api.getSession());

  const login = async (email, password) => {
    const u = await api.login(email, password);
    setUser(u);
    return u;
  };
  const register = async (data) => {
    const u = await api.register(data);
    setUser(u);
    return u;
  };
  const logout = () => {
    api.logout();
    setUser(null);
  };
  const refresh = async (patch) => {
    const u = await api.updateProfile(user.id, patch);
    setUser(u);
    return u;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
