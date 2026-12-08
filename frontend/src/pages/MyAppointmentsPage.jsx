import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import NotificationBanner from '../components/NotificationBanner';
import {
  ActivityIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  RefreshIcon,
  StethoscopeIcon,
} from '../components/Icons';

const STATUS_OPTIONS = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const TYPE_OPTIONS = [
  { value: 'All', label: 'All Visits' },
  { value: 'in-person', label: 'In-person' },
  { value: 'video', label: 'Video' },
];

function AppointmentSkeletons() {
  return (
    <div className="appointments-list">
      {[1, 2, 3].map((n) => (
        <div key={n} className="card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="skeleton" style={{ width: 50, height: 50, borderRadius: 12 }} />
              <div style={{ display: 'grid', gap: 6 }}>
                <div className="skeleton" style={{ height: 18, width: 170 }} />
                <div className="skeleton" style={{ height: 14, width: 110 }} />
              </div>
            </div>
            <div className="skeleton" style={{ height: 24, width: 90, borderRadius: 999 }} />
          </div>
          <div className="skeleton" style={{ height: 56 }} />
        </div>
      ))}
    </div>
  );
}

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [cancellingNo, setCancellingNo] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api('/appointments/my', { token });
      setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to load your appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;
    setFeedback({ type: '', text: '' });
    setCancellingNo(appointmentNo);
    try {
      const data = await api(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // Update only this appointment from the response without re-fetching
      setAppointments((prev) => prev.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
      setFeedback({
        type: 'success',
        text: `Appointment #${appointmentNo} has been cancelled.`,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setFeedback({ type: 'error', text: err.message || 'Could not cancel appointment.' });
    } finally {
      setCancellingNo('');
    }
  };

  const stats = useMemo(() => {
    const total = appointments.length;
    const upcoming = appointments.filter((a) => ['booked', 'checked-in', 'in-consultation'].includes(a.status)).length;
    const completed = appointments.filter((a) => a.status === 'completed').length;
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length;
    return { total, upcoming, completed, cancelled };
  }, [appointments]);

  const visible = useMemo(
    () =>
      appointments.filter(
        (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
      ),
    [appointments, status, type]
  );

  return (
    <div>
      <section className="page-hero">
        <div>
          <h1>My Appointments</h1>
          <p>Review upcoming visits, monitor consultation progress, or cancel booked slots.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchAppointments}
            disabled={loading}
          >
            <RefreshIcon size={15} />
            <span>Refresh</span>
          </button>
          <Link to="/book" className="btn btn-primary btn-sm">
            <StethoscopeIcon size={15} />
            <span>Book New Visit</span>
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="Appointment summary">
        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
            <div className="stat-label">Total Visits</div>
          </div>
          <div className="stat-icon">
            <CalendarIcon size={20} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? '—' : stats.upcoming}</div>
            <div className="stat-label">Active &amp; Upcoming</div>
          </div>
          <div className="stat-icon">
            <ClockIcon size={20} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? '—' : stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-icon">
            <CheckCircleIcon size={20} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-value">{loading ? '—' : stats.cancelled}</div>
            <div className="stat-label">Cancelled</div>
          </div>
          <div className="stat-icon" style={{ background: '#f1f5f9', color: '#475569' }}>
            <ActivityIcon size={20} />
          </div>
        </div>
      </section>

      <div className="card" style={{ padding: 16, marginBottom: 18 }}>
        <div className="filter-toolbar" style={{ marginBottom: 0 }}>
          <div className="pill-group" role="group" aria-label="Filter by status">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className={`filter-pill ${status === s ? 'active' : ''}`}
                onClick={() => setStatus(s)}
                style={{ textTransform: 'capitalize' }}
              >
                {s === 'All' ? 'All Statuses' : s.replace('-', ' ')}
              </button>
            ))}
          </div>

          <div style={{ minWidth: 160 }}>
            <select
              aria-label="Filter by visit type"
              className="select"
              style={{ height: 36, fontSize: '0.84rem' }}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div style={{ marginBottom: 16 }}>
          <NotificationBanner
            type={feedback.type === 'success' ? 'success' : 'error'}
            message={feedback.text}
            onClose={() => setFeedback({ type: '', text: '' })}
          />
        </div>
      )}

      {error && (
        <div style={{ marginBottom: 16 }}>
          <NotificationBanner
            type="error"
            message={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <span>{error}</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={fetchAppointments}>
                  <RefreshIcon size={14} />
                  <span>Try Again</span>
                </button>
              </div>
            }
          />
        </div>
      )}

      {loading ? (
        <AppointmentSkeletons />
      ) : !error && visible.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <CalendarIcon size={26} />
          </div>
          {appointments.length === 0 ? (
            <>
              <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>No appointments yet</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 380, fontSize: '0.9rem' }}>
                When you book an in-person or video visit with a MediSlot specialist, it will appear here.
              </p>
              <Link to="/book" className="btn btn-primary btn-sm" style={{ marginTop: 6 }}>
                Book Your First Appointment
              </Link>
            </>
          ) : (
            <>
              <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>No matching appointments</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 380, fontSize: '0.9rem' }}>
                No appointments match the selected status or visit type filters.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 6 }}
                onClick={() => {
                  setStatus('All');
                  setType('All');
                }}
              >
                Clear Filters
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="appointments-list">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name}
              specialization={a.doctorId?.specialization}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
              cancelling={cancellingNo === a.appointmentNo}
            />
          ))}
        </div>
      )}
    </div>
  );
}
