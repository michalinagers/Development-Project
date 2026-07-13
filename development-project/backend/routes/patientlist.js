const express = require('express');
const router = express.Router();
const pool = require('../config/db'); 

//fetching all patients with their details, this is used for the patient list page on the frontend
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.user_id,
        u.user_fname,
        u.user_mname,
        u.user_lname,
        u.user_email,
        u.user_phone,
        u.user_dob,
        pd.patientdetails_id,
        pd.dob AS patient_dob,
        pd.gender,
        pd.nhs_no
        FROM users u
        LEFT JOIN patient_details pd
        ON u.user_id = pd.user_id
        WHERE u.role_id = 1
        ORDER BY u.user_lname, u.user_fname;
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//fetching single patient by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`
      SELECT 
        u.user_id,
        u.user_fname,
        u.user_mname,
        u.user_lname,
        u.user_email,
        u.user_phone,
        u.user_dob,

        pd.patientdetails_id,
        pd.dob AS patient_dob,
        pd.gender,
        pd.nhs_no,

        sd.staffdetails_id,
        sd.department,
        sd.job_id,

        j.job_name

      FROM users u
      LEFT JOIN patient_details pd
        ON u.user_id = pd.user_id
      LEFT JOIN staff_details sd
        ON u.user_id = sd.user_id
      LEFT JOIN jobs j
        ON sd.job_id = j.job_id 

      WHERE u.user_id = $1   
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;