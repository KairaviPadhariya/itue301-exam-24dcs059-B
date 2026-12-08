import React from 'react';
import DoctorAvatar from './DoctorAvatar';
import { BuildingIcon, CalendarIcon, ClockIcon, VideoIcon, XIcon } from './Icons';

const STATUS_LABELS = {
  booked: 'Booked',
  'checked-in': 'Checked-in',
  'in-consultation': 'In Consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const FLOW_STEPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'checked-in', label: 'Checked-in' },
  { key: 'in-consultation', label: 'Consultation' },
  { key: 'completed', label: 'Completed' },
];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelling = false,
}) {
  const currentStepIndex = FLOW_STEPS.findIndex((step) => step.key === status);

  return (
    <article className="card appointment-card">
      <div className="appointment-card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <DoctorAvatar name={doctorName || ''} size={50} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                {doctorName || 'Clinic Specialist'}
              </h3>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  background: 'var(--bg-subtle)',
                  padding: '2px 8px',
                  borderRadius: 6,
                  border: '1px solid var(--border-subtle)',
                }}
              >
                #{appointmentNo}
              </span>
            </div>
            {specialization && (
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--teal-700)', marginTop: 2 }}>
                {specialization}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${visitType === 'video' ? 'badge-video' : 'badge-in-person'}`}>
            {visitType === 'video' ? <VideoIcon size={13} /> : <BuildingIcon size={13} />}
            <span>{visitType === 'video' ? 'Video Visit' : 'In-person'}</span>
          </span>
          <span className={`badge badge-${status}`}>
            {STATUS_LABELS[status] || status}
          </span>
        </div>
      </div>

      <div className="appointment-meta-grid">
        <div>
          <div className="meta-item-label">Date</div>
          <div className="meta-item-val">
            <CalendarIcon size={15} />
            <span>{formatDate(date)}</span>
          </div>
        </div>

        <div>
          <div className="meta-item-label">Time Slot</div>
          <div className="meta-item-val">
            <ClockIcon size={15} />
            <span>{timeSlot}</span>
          </div>
        </div>

        <div>
          <div className="meta-item-label">Consultation Fee</div>
          <div className="meta-item-val" style={{ color: 'var(--navy-900)' }}>
            ₹{fee}
          </div>
        </div>
      </div>

      {status !== 'cancelled' && currentStepIndex !== -1 && (
        <div className="progress-track" aria-label="Appointment progress">
          {FLOW_STEPS.map((step, idx) => {
            const done = idx <= currentStepIndex;
            return (
              <div key={step.key} className="progress-step">
                <div className={`progress-bar ${done ? 'done' : ''}`} />
                <span className={`progress-step-label ${done ? 'done' : ''}`}>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {status === 'booked' && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            disabled={cancelling}
            onClick={() => onCancel(appointmentNo)}
          >
            <XIcon size={14} />
            <span>{cancelling ? 'Cancelling…' : 'Cancel Appointment'}</span>
          </button>
        </div>
      )}
    </article>
  );
}
