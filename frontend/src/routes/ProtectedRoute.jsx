import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_POR_ROL } from '../constants.js';

// La ruta solo oculta pantallas: el backend debe validar el rol en cada endpoint.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to={HOME_POR_ROL[user.rol] || '/login'} replace />;
  return <Outlet />;
}
