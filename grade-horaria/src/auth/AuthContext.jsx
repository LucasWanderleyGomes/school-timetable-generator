import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      if (auth.isAutenticado()) {
        try {
          const u = await auth.eu();
          setUsuario(u);
        } catch {
          auth.logout();
        }
      }
      setCarregando(false);
    })();

    const aoDeslogar = () => setUsuario(null);
    window.addEventListener("auth:logout", aoDeslogar);
    return () => window.removeEventListener("auth:logout", aoDeslogar);
  }, []);

  const login = async (username, password) => {
    await auth.login(username, password);
    const u = await auth.eu();
    setUsuario(u);
  };

  const registrar = async (username, email, password) => {
    await auth.registrar(username, email, password);
    await login(username, password);
  };

  const logout = () => {
    auth.logout();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de um <AuthProvider>");
  return ctx;
}
