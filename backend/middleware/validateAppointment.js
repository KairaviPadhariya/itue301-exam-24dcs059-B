const mongoose = require('mongoose');

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const bad = (message) => res.status(400).json({ success: false, message });

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) return bad('doctorId is invalid');

  // date must be YYYY-MM-DD, a real calendar date, and not in the past
  const validShape = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const parsed = validShape ? new Date(`${date}T00:00:00.000Z`) : null;
  if (!parsed || isNaN(parsed) || parsed.toISOString().slice(0, 10) !== date) {
    return bad('date must be a valid date in YYYY-MM-DD format');
  }
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (date < today) return bad('date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return bad(`timeSlot must be one of: ${SLOTS.join(', ')}`);
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return bad('visitType must be in-person or video');
  }
  next();
};
