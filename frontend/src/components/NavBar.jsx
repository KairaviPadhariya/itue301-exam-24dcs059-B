import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={{ display: 'flex', gap: 16, padding: 12, background: '#1e3a5f', color: '#fff', alignItems: 'center' }}>
      <strong>MediSlot</strong>
      {!token && <Link to="/" style={{ color: '#fff' }}>Login</Link>}
      {token && (
        <>
          <Link to="/book" style={{ color: '#fff' }}>Book</Link>
          <Link to="/my-appointments" style={{ color: '#fff' }}>My Appointments</Link>
          {role === 'doctor' && <Link to="/doctor" style={{ color: '#fff' }}>Doctor Panel</Link>}
          <span style={{ marginLeft: 'auto' }}>{user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </>
      )}
    </nav>
  );
}
