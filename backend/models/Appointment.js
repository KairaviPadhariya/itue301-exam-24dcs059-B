const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentNo: String,
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  date: Date,
  timeSlot: String,
  visitType: { type: String, default: 'in-person' },
  fee: Number,
  status: { type: String, default: 'booked' },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
