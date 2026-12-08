const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo} | ${doctorName} | ${new Date(date).toISOString().slice(0, 10)} ${timeSlot}`);
    await delay(2000); // simulated SMS
    console.log(`[REMINDER] done ${new Date().toISOString()} - ${appointmentNo}`);
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crash the server
  }
});
