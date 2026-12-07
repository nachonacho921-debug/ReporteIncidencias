
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  login as loginApi,
  registrarUsuario,
} from '../api/services.js';
import { TOKEN_KEY, setUnauthorizedHandler } from '../api/client.js';
import { ROLES } from '../constants.js';

const AuthContext = createContext(null);
const USER_KEY = 'ziven_user';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem(TOKEN_KEY) ? readUser() : null
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const guardarSesion = (respuesta) => {
    const usuario = respuesta?.usuario;

    if (
      !respuesta?.token ||
      !usuario ||
      !Object.values(ROLES).includes(usuario.rol)
    ) {
      throw new Error('Respuesta de autenticación no válida.');
    }

    localStorage.setItem(TOKEN_KEY, respuesta.token);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));

    setUser(usuario);
    return usuario;
  };

  const login = async (email, password) => {
    const respuesta = await loginApi(email, password);
    return guardarSesion(respuesta);
  };

  const register = async (datos) => {
    const respuesta = await registrarUsuario(datos);
    return guardarSesion(respuesta);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
