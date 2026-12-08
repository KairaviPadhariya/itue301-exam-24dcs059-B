import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DoctorAvatar from '../components/DoctorAvatar';
import NotificationBanner from '../components/NotificationBanner';
import {
  ArrowRightIcon,
  BanIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  RefreshIcon,
  SearchIcon,
  StethoscopeIcon,
  VideoIcon,
} from '../components/Icons';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

function DoctorSkeletons() {
  return (
    <div className="doctors-grid">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="card" style={{ padding: 18, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="skeleton" style={{ width: 64, height: 64, borderRadius: 14 }} />
            <div style={{ flex: 1, display: 'grid', gap: 8 }}>
              <div className="skeleton" style={{ height: 18, width: '75%' }} />
              <div className="skeleton" style={{ height: 14, width: '50%' }} />
            </div>
          </div>
          <div className="skeleton" style={{ height: 38 }} />
          <div className="skeleton" style={{ height: 38 }} />
        </div>
      ))}
    </div>
  );
}

export default function BookAppointmentPage() {
  const { token, user } = useAuth();
  const bookingPanelRef = useRef(null);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState({ type: '', text: '', appointmentNo: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadDoctors = () => {
    setLoadingDoctors(true);
    setLoadError('');
    api('/doctors')
      .then((d) => setDoctors(Array.isArray(d.doctors) ? d.doctors : []))
      .catch((err) => setLoadError(err.message || 'Could not load doctors. Please try again.'))
      .finally(() => setLoadingDoctors(false));
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const specializations = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialization).filter(Boolean)));
    return ['All', ...unique];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (onlyAvailable && !doc.isAvailable) return false;
      if (specializationFilter !== 'All' && doc.specialization !== specializationFilter) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q)
      );
    });
  }, [doctors, search, specializationFilter, onlyAvailable]);

  const availableCount = useMemo(() => doctors.filter((d) => d.isAvailable).length, [doctors]);

  // Derived during render, NOT stored in state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const baseFee = selectedDoctor ? selectedDoctor.consultationFee : null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;
  const videoSavings = baseFee !== null && visitType === 'video' ? baseFee - payableFee : 0;

  const handleSelectDoctor = (doc) => {
    if (!doc.isAvailable) return;
    setDoctorId(doc._id);
    setResult({ type: '', text: '', appointmentNo: '' });
    if (window.innerWidth <= 960 && bookingPanelRef.current) {
      bookingPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!doctorId) {
      setResult({ type: 'error', text: 'Please select an available doctor first.', appointmentNo: '' });
      return;
    }
    if (!date) {
      setResult({ type: 'error', text: 'Please choose an appointment date.', appointmentNo: '' });
      return;
    }
    if (!timeSlot) {
      setResult({ type: 'error', text: 'Please select a preferred time slot.', appointmentNo: '' });
      return;
    }

    setSubmitting(true);
    setResult({ type: '', text: '', appointmentNo: '' });
    try {
      const data = await api('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setResult({
        type: 'success',
        text: `Your appointment is confirmed! Reference number: ${data.appointmentNo}`,
        appointmentNo: data.appointmentNo,
      });
    } catch (err) {
      setResult({ type: 'error', text: err.message || 'Unable to book appointment.', appointmentNo: '' });
    } finally {
      setSubmitting(false);
    }
  };

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <div>
      <section className="page-hero">
        <div>
          <h1>Welcome, {user?.name || 'Patient'}</h1>
          <p>Find an available specialist, choose in-clinic or video consultation, and confirm your slot.</p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-val">{loadingDoctors ? '—' : availableCount}</div>
            <div className="hero-stat-label">Available Doctors</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">{SLOTS.length}</div>
            <div className="hero-stat-label">Daily Time Slots</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">20% Off</div>
            <div className="hero-stat-label">Video Visits</div>
          </div>
        </div>
      </section>

      <div className="booking-layout">
        <section aria-label="Doctor directory">
          <div className="card" style={{ padding: 16, marginBottom: 16 }}>
            <div className="filter-toolbar" style={{ marginBottom: specializations.length > 1 ? 12 : 0 }}>
              <div className="input-wrap search-box">
                <span className="input-icon-left">
                  <SearchIcon size={17} />
                </span>
                <input
                  type="search"
                  className="input has-left-icon"
                  placeholder="Search doctors by name or specialization…"
                  aria-label="Search doctors by name or specialization"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button
                type="button"
                className={`filter-pill ${onlyAvailable ? 'active' : ''}`}
                onClick={() => setOnlyAvailable((prev) => !prev)}
                aria-pressed={onlyAvailable}
              >
                {onlyAvailable ? 'Showing Available Only' : 'Available Only'}
              </button>
            </div>

            {specializations.length > 1 && (
              <div className="pill-group" role="group" aria-label="Filter by specialization">
                {specializations.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    className={`filter-pill ${specializationFilter === spec ? 'active' : ''}`}
                    onClick={() => setSpecializationFilter(spec)}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loadError && (
            <div style={{ marginBottom: 16 }}>
              <NotificationBanner
                type="error"
                message={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <span>{loadError}</span>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={loadDoctors}>
                      <RefreshIcon size={14} />
                      <span>Retry</span>
                    </button>
                  </div>
                }
              />
            </div>
          )}

          {loadingDoctors ? (
            <DoctorSkeletons />
          ) : filteredDoctors.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-icon">
                <StethoscopeIcon size={26} />
              </div>
              <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>No matching doctors found</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 360, fontSize: '0.9rem' }}>
                Try clearing your search term or switching specialization filters to view all clinic specialists.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setSpecializationFilter('All');
                  setOnlyAvailable(false);
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="doctors-grid">
              {filteredDoctors.map((doc) => {
                const isSelected = doc._id === doctorId;
                const videoFee = Math.round(doc.consultationFee * 0.8);
                return (
                  <article
                    key={doc._id}
                    className={`card doctor-card ${!doc.isAvailable ? 'doctor-card-unavailable' : ''} ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="doctor-card-head">
                      <DoctorAvatar name={doc.name} size={64} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                          <span className={`badge ${doc.isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
                            {doc.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                        </div>
                        <h3 className="doctor-name">{doc.name}</h3>
                        <div className="doctor-spec">{doc.specialization}</div>
                      </div>
                    </div>

                    <div className="doctor-fee-row">
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 600 }}>
                          IN-PERSON FEE
                        </div>
                        <div className="doctor-fee-amount">₹{doc.consultationFee}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--teal-700)', fontSize: '0.74rem', fontWeight: 600 }}>
                          VIDEO (20% OFF)
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--teal-700)' }}>₹{videoFee}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!doc.isAvailable}
                      onClick={() => handleSelectDoctor(doc)}
                      className={`btn btn-full ${
                        !doc.isAvailable ? 'btn-secondary' : isSelected ? 'btn-navy' : 'btn-primary'
                      }`}
                    >
                      {!doc.isAvailable ? (
                        <>
                          <BanIcon size={15} />
                          <span>Currently Unavailable</span>
                        </>
                      ) : isSelected ? (
                        <>
                          <CheckCircleIcon size={16} />
                          <span>Selected for Booking</span>
                        </>
                      ) : (
                        <>
                          <CalendarIcon size={16} />
                          <span>Book Appointment</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside ref={bookingPanelRef} className="card-elevated booking-panel" aria-label="Appointment booking form">
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.2rem', color: 'var(--navy-900)' }}>
              Schedule Visit
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Select a specialist, preferred date, and slot to calculate your fee.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
            <div className="field">
              <label htmlFor="book-doctor" className="field-label">
                Specialist
              </label>
              <select
                id="book-doctor"
                className="select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">Select an available doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                    {d.name} ({d.specialization}) — ₹{d.consultationFee}
                    {!d.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedDoctor && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--teal-50)',
                  border: '1px solid #99f6e4',
                }}
              >
                <DoctorAvatar name={selectedDoctor.name} size={44} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy-900)' }}>
                    {selectedDoctor.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--teal-700)', fontWeight: 600 }}>
                    {selectedDoctor.specialization}
                  </div>
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="book-date" className="field-label">
                Appointment Date
              </label>
              <div className="input-wrap">
                <span className="input-icon-left">
                  <CalendarIcon size={16} />
                </span>
                <input
                  id="book-date"
                  type="date"
                  min={today}
                  className="input has-left-icon"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="field-label">Time Slot</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <ClockIcon size={13} />
                  30-min sessions
                </span>
              </div>
              <div className="slot-grid" role="group" aria-label="Select time slot">
                {SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-btn ${timeSlot === slot ? 'active' : ''}`}
                    aria-pressed={timeSlot === slot}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field-label">Visit Type</span>
              <div className="visit-type-grid" role="group" aria-label="Visit type">
                <button
                  type="button"
                  className={`visit-type-btn ${visitType === 'in-person' ? 'active' : ''}`}
                  aria-pressed={visitType === 'in-person'}
                  onClick={() => setVisitType('in-person')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy-900)' }}>
                    <BuildingIcon size={15} />
                    In-person
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Clinic consultation</span>
                </button>

                <button
                  type="button"
                  className={`visit-type-btn ${visitType === 'video' ? 'active' : ''}`}
                  aria-pressed={visitType === 'video'}
                  onClick={() => setVisitType('video')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy-900)' }}>
                    <VideoIcon size={15} />
                    Video
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--teal-700)', fontWeight: 600 }}>20% discount</span>
                </button>
              </div>
            </div>

            <div className="fee-summary-box" aria-live="polite">
              <div className="fee-row">
                <span>Consultation Fee</span>
                <span>{baseFee !== null ? `₹${baseFee}` : '—'}</span>
              </div>
              {visitType === 'video' && (
                <div className="fee-row" style={{ color: 'var(--teal-700)', fontWeight: 600 }}>
                  <span>Video Visit Savings (20%)</span>
                  <span>{baseFee !== null ? `-₹${videoSavings}` : '—'}</span>
                </div>
              )}
              <div className="fee-total-row">
                <span>Payable Fee</span>
                <span style={{ color: 'var(--teal-700)', fontSize: '1.18rem' }}>
                  {payableFee !== null ? `₹${payableFee}` : '₹___'}
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
              <span>{submitting ? 'Confirming Booking…' : 'Confirm Appointment'}</span>
              {!submitting && <ArrowRightIcon size={17} />}
            </button>

            {result.text && (
              <NotificationBanner
                type={result.type === 'success' ? 'success' : 'error'}
                message={
                  <div>
                    <div>{result.text}</div>
                    {result.type === 'success' && (
                      <div style={{ marginTop: 8 }}>
                        <Link
                          to="/my-appointments"
                          style={{ fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        >
                          <span>View in My Appointments</span>
                          <ArrowRightIcon size={14} />
                        </Link>
                      </div>
                    )}
                  </div>
                }
                onClose={() => setResult({ type: '', text: '', appointmentNo: '' })}
              />
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
