require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta',  specialization: 'Cardiology',  consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Shah',  specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Neha Patel',  specialization: 'Pediatrics',  consultationFee: 600, isAvailable: true },
    { name: 'Dr. Kiran Joshi', specialization: 'Orthopedics', consultationFee: 700, isAvailable: false },
  ]);
  // doctor login account (role set directly; register endpoint can't create doctors)
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({
    name: 'Dr. Login', email: 'doctor@medislot.com',
    password: await bcrypt.hash('Doctor@123', 10), phone: '9876543210', role: 'doctor',
  });
  console.log('Seeded');
  process.exit(0);
})();
