import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await api('/appointments/my', { token });
        if (!ignore) setAppointments(data.appointments);
      } catch (err) {
        if (err.status === 401) { logout(); navigate('/'); return; }
        if (!ignore) setError('Unable to load your appointments. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;
    setActionError('');
    try {
      const data = await api(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // update only this appointment from the response, no re-fetch
      setAppointments((prev) => prev.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setActionError(err.message);
    }
  };

  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  if (loading) return <p>Loading your appointments…</p>;
  if (error) return <p style={{ color: 'crimson' }}>{error}</p>;

  return (
    <div>
      <h2>My Appointments</h2>
      <div style={{ display: 'flex', gap: 10 }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {['All', 'in-person', 'video'].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {actionError && <p style={{ color: 'crimson' }}>{actionError}</p>}
      {visible.length === 0 && <p>No appointments found.</p>}
      {visible.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
