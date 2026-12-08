const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 14, margin: '10px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{appointmentNo}</strong>
        <span style={{ background: STATUS_COLORS[status], color: '#fff', padding: '2px 12px', borderRadius: 999, fontSize: 13 }}>
          {status}
        </span>
      </div>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)} | Time: {timeSlot}</p>
      <p>
        Visit: {visitType}{' '}
        {visitType === 'video' && (
          <span style={{ background: '#7c3aed', color: '#fff', padding: '1px 8px', borderRadius: 4, fontSize: 12 }}>VIDEO</span>
        )}
      </p>
      <p>Fee: ₹{fee}</p>
      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </div>
  );
}
