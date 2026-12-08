const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, lowercase: true },
  password: { type: String, select: false },
  phone: String,
  role: { type: String, default: 'patient' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
