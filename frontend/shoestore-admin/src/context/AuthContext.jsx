import { createContext, useContext, useEffect, useState } from "react";
import { fetchMe, userLogin, userRegister } from "../api/storeApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("userToken"));

  useEffect(() => {
    if (!localStorage.getItem("userToken")) return;
    fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem("userToken"))
      .finally(() => setLoading(false));
  }, []);

  const handle = (res) => {
    localStorage.setItem("userToken", res.accessToken);
    setUser(res.user);
    return res.user;
  };

  const login = (body) => userLogin(body).then(handle);
  const register = (body) => userRegister(body).then(handle);
  const logout = () => {
    localStorage.removeItem("userToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);