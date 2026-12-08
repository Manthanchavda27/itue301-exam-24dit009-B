import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BookAppointment from './pages/BookAppointment.jsx';
import MyAppointments from './pages/MyAppointments.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

function AppRoutes() {
  const { token, role } = useAuth();
  const homePath = token ? (role === 'doctor' ? '/doctor' : '/book-appointment') : '/login';

  return (
    <div className="app-shell">
      <NavBar />
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Navigate to={homePath} replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute allowedRole="patient" />}>
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/my-appointments" element={<MyAppointments />} />
          </Route>
          <Route element={<ProtectedRoute allowedRole="doctor" unauthorizedTo="/my-appointments" />}>
            <Route path="/doctor" element={<Suspense fallback={<p>Loading doctor tools...</p>}><DoctorPanel /></Suspense>} />
          </Route>
          <Route path="*" element={<Navigate to={homePath} replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
