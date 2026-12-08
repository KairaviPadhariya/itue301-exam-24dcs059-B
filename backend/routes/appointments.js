const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const computeFee = require('../utils/fee');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();
const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// POST /api/v1/appointments
router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body; // client fee ignored

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
  }

  const day = new Date(`${date}T00:00:00.000Z`); // midnight UTC
  const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
  }

  const appointmentNo = 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);
  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId,
    date: day,
    timeSlot,
    visitType,
    fee: computeFee(doctor.consultationFee, visitType),
  });

  // fire-and-forget: emit() returns immediately, listener runs async (201 not delayed)
  appointmentEvents.emit('appointment-booked', {
    appointmentNo,
    doctorName: doctor.name,
    date: appointment.date,
    timeSlot,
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

// PATCH /api/v1/appointments/:id/cancel  (owner only, only when booked)
router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appt.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' });
  }
  if (appt.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate('doctorId', 'name specialization');
  res.status(200).json({ success: true, appointment: appt });
}));

// PATCH /api/v1/appointments/:id/status  (doctor, forward only)
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const idx = FLOW.indexOf(appt.status);
  if (idx === -1 || idx === FLOW.length - 1) {
    return res.status(400).json({ success: false, message: `Cannot move from status "${appt.status}"` });
  }
  const next = FLOW[idx + 1];
  if (req.body.status && req.body.status !== next) {
    return res.status(400).json({ success: false, message: `Invalid move. Next allowed status is "${next}"` });
  }
  appt.status = next;
  await appt.save();
  res.status(200).json({ success: true, appointment: appt });
}));

module.exports = router;
