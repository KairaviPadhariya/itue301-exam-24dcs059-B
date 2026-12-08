import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import DoctorPanel from './pages/DoctorPanel'; // eager import (made lazy in Task 2)

export default function App() {
  return (
    <>
      <NavBar />
      <div style={{ maxWidth: 700, margin: '20px auto', padding: '0 12px' }}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorPanel /></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  );
}
