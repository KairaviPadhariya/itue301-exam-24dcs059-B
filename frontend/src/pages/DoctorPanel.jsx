import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DoctorAvatar from '../components/DoctorAvatar';
import NotificationBanner from '../components/NotificationBanner';
import {
  ActivityIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  RefreshIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
} from '../components/Icons';

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function DoctorPanel() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');
  const [togglingId, setTogglingId] = useState('');
  const [doctorNotice, setDoctorNotice] = useState({ type: '', text: '' });

  const [appointmentId, setAppointmentId] = useState('');
  const [targetStatus, setTargetStatus] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusNotice, setStatusNotice] = useState({ type: '', text: '' });
  const [updatedAppointments, setUpdatedAppointments] = useState([]);

  const loadDoctors = useCallback(async () => {
    try {
      setLoadingDoctors(true);
      setDoctorsError('');
      const data = await api('/doctors');
      setDoctors(Array.isArray(data.doctors) ? data.doctors : []);
    } catch (err) {
      setDoctorsError(err.message || 'Could not load clinic doctors.');
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleToggleAvailability = async (doctor) => {
    setDoctorNotice({ type: '', text: '' });
    setTogglingId(doctor._id);
    try {
      const data = await api(`/doctors/${doctor._id}`, { method: 'PATCH', token });
      setDoctors((prev) => prev.map((d) => (d._id === data.doctor._id ? data.doctor : d)));
      setDoctorNotice({
        type: 'success',
        text: `${data.doctor.name} is now marked as ${data.doctor.isAvailable ? 'Available' : 'Unavailable'}.`,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setDoctorNotice({ type: 'error', text: err.message || 'Could not update availability.' });
    } finally {
      setTogglingId('');
    }
  };

  const advanceAppointmentStatus = async (idToUpdate, explicitNextStatus = '') => {
    const trimmedId = idToUpdate.trim();
    if (!trimmedId) {
      setStatusNotice({ type: 'error', text: 'Enter a valid Appointment ID to update its status.' });
      return;
    }

    setUpdatingStatus(true);
    setStatusNotice({ type: '', text: '' });
    try {
      const body = explicitNextStatus ? { status: explicitNextStatus } : undefined;
      const data = await api(`/appointments/${trimmedId}/status`, {
        method: 'PATCH',
        token,
        body,
      });

      const updated = data.appointment;
      setUpdatedAppointments((prev) => {
        const exists = prev.some((item) => item._id === updated._id);
        return exists
          ? prev.map((item) => (item._id === updated._id ? updated : item))
          : [updated, ...prev];
      });
      setStatusNotice({
        type: 'success',
        text: `Appointment #${updated.appointmentNo} moved to "${updated.status}".`,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setStatusNotice({ type: 'error', text: err.message || 'Could not advance appointment status.' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    advanceAppointmentStatus(appointmentId, targetStatus);
  };

  const availabilityStats = useMemo(() => {
    const total = doctors.length;
    const available = doctors.filter((d) => d.isAvailable).length;
    return { total, available, unavailable: total - available };
  }, [doctors]);

  return (
    <div>
      <section className="page-hero">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: '0.78rem', fontWeight: 600, color: '#99f6e4', marginBottom: 6 }}>
            <ShieldCheckIcon size={15} />
            <span>Clinician Operations</span>
          </div>
          <h1>Doctor Dashboard</h1>
          <p>
            Welcome, {user?.name || 'Doctor'}. Manage specialist availability and advance patient visit stages.
          </p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-val">{loadingDoctors ? '—' : availabilityStats.total}</div>
            <div className="stat-label" style={{ color: 'rgba(255,255,255,0.78)' }}>Total Doctors</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">{loadingDoctors ? '—' : availabilityStats.available}</div>
            <div className="stat-label" style={{ color: 'rgba(255,255,255,0.78)' }}>Available</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">{loadingDoctors ? '—' : availabilityStats.unavailable}</div>
            <div className="stat-label" style={{ color: 'rgba(255,255,255,0.78)' }}>Unavailable</div>
          </div>
        </div>
      </section>

      <div className="doctor-panel-grid">
        {/* Availability Controls */}
        <section className="card" style={{ padding: 22 }} aria-label="Doctor availability controls">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', color: 'var(--navy-900)' }}>
                Specialist Availability
              </h2>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Toggle live booking availability for clinic doctors.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadDoctors}
              disabled={loadingDoctors}
            >
              <RefreshIcon size={14} />
              <span>Refresh</span>
            </button>
          </div>

          {doctorNotice.text && (
            <div style={{ marginBottom: 14 }}>
              <NotificationBanner
                type={doctorNotice.type === 'success' ? 'success' : 'error'}
                message={doctorNotice.text}
                onClose={() => setDoctorNotice({ type: '', text: '' })}
              />
            </div>
          )}

          {doctorsError && (
            <div style={{ marginBottom: 14 }}>
              <NotificationBanner type="error" message={doctorsError} />
            </div>
          )}

          {loadingDoctors ? (
            <div style={{ display: 'grid', gap: 12 }}>
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton" style={{ height: 74 }} />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">
                <StethoscopeIcon size={24} />
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>No doctors found in the clinic directory.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {doctors.map((doc) => {
                const isBusy = togglingId === doc._id;
                return (
                  <div
                    key={doc._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      padding: 14,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      background: doc.isAvailable ? 'var(--bg-surface)' : '#f8fafc',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <DoctorAvatar name={doc.name} size={48} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.96rem' }}>
                          {doc.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          <span style={{ color: 'var(--teal-700)', fontWeight: 600 }}>{doc.specialization}</span>
                          {' • '}₹{doc.consultationFee}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAvailability(doc)}
                      className={`toggle-btn ${doc.isAvailable ? 'is-on' : 'is-off'}`}
                      aria-pressed={doc.isAvailable}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: doc.isAvailable ? 'var(--success-700)' : '#64748b',
                        }}
                      />
                      <span>
                        {isBusy ? 'Updating…' : doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Appointment Status Workflow */}
        <section className="card" style={{ padding: 22 }} aria-label="Appointment status management">
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', color: 'var(--navy-900)' }}>
              Appointment Status Workflow
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Advance a patient appointment sequentially along the clinical flow.
            </p>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 18,
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
              Allowed Forward Transitions
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
              {STATUS_FLOW.map((stage, idx) => (
                <React.Fragment key={stage}>
                  <span className={`badge badge-${stage}`}>{stage.replace('-', ' ')}</span>
                  {idx < STATUS_FLOW.length - 1 && (
                    <span style={{ color: 'var(--text-muted)', display: 'inline-flex' }}>
                      <ArrowRightIcon size={13} />
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <form onSubmit={handleStatusSubmit} style={{ display: 'grid', gap: 14, marginBottom: 18 }}>
            <div className="field">
              <label htmlFor="doctor-appt-id" className="field-label">
                Appointment ID
              </label>
              <input
                id="doctor-appt-id"
                type="text"
                className="input"
                placeholder="Paste MongoDB Appointment _id"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="doctor-next-status" className="field-label">
                Target Status (Optional — defaults to next stage)
              </label>
              <select
                id="doctor-next-status"
                className="select"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
              >
                <option value="">Auto-advance to next stage</option>
                <option value="checked-in">checked-in</option>
                <option value="in-consultation">in-consultation</option>
                <option value="completed">completed</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={updatingStatus}>
              <ActivityIcon size={16} />
              <span>{updatingStatus ? 'Updating Status…' : 'Advance Appointment Status'}</span>
            </button>
          </form>

          {statusNotice.text && (
            <div style={{ marginBottom: 16 }}>
              <NotificationBanner
                type={statusNotice.type === 'success' ? 'success' : 'error'}
                message={statusNotice.text}
                onClose={() => setStatusNotice({ type: '', text: '' })}
              />
            </div>
          )}

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: 10 }}>
              Updated in This Session ({updatedAppointments.length})
            </div>

            {updatedAppointments.length === 0 ? (
              <div
                style={{
                  padding: 18,
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--border-strong)',
                  background: '#f8fafc',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                }}
              >
                Appointments updated via the clinic workflow API will appear here with quick-advance actions.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {updatedAppointments.map((appt) => {
                  const idx = STATUS_FLOW.indexOf(appt.status);
                  const nextStage = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
                  return (
                    <div
                      key={appt._id}
                      style={{
                        padding: 14,
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        display: 'grid',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ color: 'var(--navy-900)' }}>#{appt.appointmentNo}</strong>
                        <span className={`badge badge-${appt.status}`}>{appt.status.replace('-', ' ')}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Date: {formatDate(appt.date)} • Slot: {appt.timeSlot} • Visit: {appt.visitType} • ₹{appt.fee}
                      </div>
                      {nextStage ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={updatingStatus}
                          onClick={() => advanceAppointmentStatus(appt._id, nextStage)}
                        >
                          <CheckCircleIcon size={14} />
                          <span>Move to {nextStage.replace('-', ' ')}</span>
                        </button>
                      ) : (
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--success-700)' }}>
                          Consultation workflow completed.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
