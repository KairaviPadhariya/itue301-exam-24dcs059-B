const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');
const { cache, DOCTORS_KEY } = require('../utils/cache');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const cached = cache.get(DOCTORS_KEY);
  if (cached !== undefined) {
    res.setHeader('X-Cache', 'HIT');
    return res.status(200).json({ success: true, doctors: cached });
  }
  const doctors = await Doctor.find().lean();
  cache.set(DOCTORS_KEY, doctors);
  res.setHeader('X-Cache', 'MISS');
  res.status(200).json({ success: true, doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(DOCTORS_KEY); // next GET is a MISS
  res.status(200).json({ success: true, doctor });
}));

module.exports = router;
