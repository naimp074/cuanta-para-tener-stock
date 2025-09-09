import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("usuarioLogueado");
    if (savedUser) {
      setUsuario(JSON.parse(savedUser));
    }
  }, []);

  const login = (nombre) => {
    localStorage.setItem("usuarioLogueado", JSON.stringify({ nombre }));
    setUsuario({ nombre });
  };

  const logout = () => {
    localStorage.removeItem("usuarioLogueado");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
