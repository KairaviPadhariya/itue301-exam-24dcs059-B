const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const doctors = await Doctor.find().lean();
  res.status(200).json({ success: true, doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  res.status(200).json({ success: true, doctor });
}));

module.exports = router;
