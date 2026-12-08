const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const computeFee = require('../utils/fee');

const router = express.Router();
const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// POST /api/v1/appointments
router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  const appointmentNo = 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);
  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId,
    date: new Date(`${date}T00:00:00.000Z`),
    timeSlot,
    visitType,
    fee: computeFee(doctor.consultationFee, visitType),
  });
  res.status(201).json({ success: true, message: 'Appointment booked', appointmentNo, appointment });
}));

// GET /api/v1/appointments/my
router.get('/my', authGuard, authorize('patient'), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.status(200).json({ success: true, count: appointments.length, appointments });
}));

// PATCH /api/v1/appointments/:id/cancel  (owner only)
router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appt.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' });
  }
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate('doctorId', 'name specialization');
  res.status(200).json({ success: true, appointment: appt });
}));

// PATCH /api/v1/appointments/:id/status  (doctor)
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  const idx = FLOW.indexOf(appt.status);
  if (idx === -1 || idx === FLOW.length - 1) {
    return res.status(400).json({ success: false, message: `Cannot move from status "${appt.status}"` });
  }
  appt.status = FLOW[idx + 1];
  await appt.save();
  res.status(200).json({ success: true, appointment: appt });
}));

module.exports = router;
