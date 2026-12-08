import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api('/doctors')
      .then((d) => setDoctors(d.doctors.filter((doc) => doc.isAvailable)))
      .catch(() => setResult({ type: 'error', text: 'Could not load doctors' }))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // derived during render, NOT stored in state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResult({ type: '', text: '' });
    try {
      const data = await api('/appointments', { method: 'POST', token, body: { doctorId, date, timeSlot, visitType } });
      setResult({ type: 'success', text: `Booked! Your appointment number is ${data.appointmentNo}` });
    } catch (err) {
      setResult({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  if (loadingDoctors) return <p>Loading doctors…</p>;

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
      <h2>Book Appointment</h2>
      <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
        <option value="">Select doctor</option>
        {doctors.map((d) => (
          <option key={d._id} value={d._id}>{d.name} ({d.specialization}) - ₹{d.consultationFee}</option>
        ))}
      </select>
      <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
      <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
        <option value="">Select time slot</option>
        {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
        <option value="in-person">In-person</option>
        <option value="video">Video</option>
      </select>
      <h3>Payable fee: ₹{payableFee ?? '___'}</h3>
      <button disabled={submitting}>{submitting ? 'Booking…' : 'Book'}</button>
      {result.text && <p style={{ color: result.type === 'error' ? 'crimson' : 'green' }}>{result.text}</p>}
    </form>
  );
}
