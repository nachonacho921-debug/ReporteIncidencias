import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import ReportanteDashboard from './pages/ReportanteDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import IncidentDetail from './pages/IncidentDetail.jsx';
import Welcome from './pages/Welcome.jsx';
import { HOME_POR_ROL, ROLES } from './constants.js';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to={HOME_POR_ROL[user.rol]} replace /> : <Welcome />}
      />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route element={<ProtectedRoute roles={[ROLES.REPORTANTE]} />}><Route path="/panel" element={<ReportanteDashboard />} /></Route>
          <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}><Route path="/admin" element={<AdminDashboard />} /></Route>
          <Route path="/incidencias/:id" element={<IncidentDetail />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user ? HOME_POR_ROL[user.rol] : '/'} replace />} />
    </Routes>
  );
}
