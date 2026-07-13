const express = require('express');
const router = express.Router();
const pool = require('../config/db'); 
const sendEmailAppointmentSubmitted = require('../ses/sendEmailAppointmentSubmitted'); //for sending emails to user when appointment is submitted

//function to format date and time for display
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toDateString();
};

const formatTime = (timeString) => {
  const time = new Date(`1970-01-01T${timeString}Z`);
  return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

//getting all appointments
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM appointments ORDER BY app_date, app_time');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//get appointments for a specific patient
router.get('/patient/:user_id', async (req, res) => {
  const { user_id } = req.params;
  console.log("Fetching appointments for user_id:", user_id);
  try {
    const result = await pool.query(
      `
      SELECT * 
      FROM appointments 
      WHERE user_id = $1
      ORDER BY app_date, app_time
      `,
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//getting appointment by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM appointments WHERE app_id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Appointment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//deleting appointment
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM appointments WHERE app_id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment deleted successfully', appointment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//adding new appointments
router.post('/', async (req, res) => {
  const { appointment_name, description = "", app_date, app_time, location, user_id } = req.body;

  if (!appointment_name || !app_date || !app_time || !user_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    //adding appointment into database
    const result = await pool.query(
      `
      INSERT INTO appointments (appointment_name, description, app_date, app_time, location, user_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [appointment_name, description, app_date, app_time, location, user_id]
    );

    const newAppointment = result.rows[0];

    //getting patient email and name for sending email notification
    const userResult = await pool.query(
      `SELECT user_email, user_fname FROM users WHERE user_id = $1`,
      [user_id]
    );

    const user = userResult.rows[0];

    //sending email notification to patient about appointment submission
    if (user && user.user_email) {
      try {
        await sendEmailAppointmentSubmitted(user.user_email, user.user_fname, newAppointment.appointment_name, newAppointment.description, formatDate(newAppointment.app_date), formatTime(newAppointment.app_time), newAppointment.location );
      } catch (emailErr) {
        console.error("Email failed:", emailErr);
      }
    }

    //return json response with new appointment details
    res.status(201).json(newAppointment);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;