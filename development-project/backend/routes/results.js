const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const sendEmailResultsReady = require("../ses/sendEmailResultsReady"); //for sending emails to user when results are ready

//function to validate ID parameters
const isValidId = (id) => Number.isInteger(id) && id > 0;
//allowed status values for results
const ALLOWED_STATUS = ["Pending", "Complete", "Failed"];

//getting all results 
router.get("/", async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);
  const offset = parseInt(req.query.offset) || 0;

  try {
    const result = await pool.query(
      `SELECT * FROM results
       ORDER BY creation_time DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json(result.rows); //returning an array of results
  } catch (err) {
    console.error("Error fetching results:", err.stack);
    res.status(500).json({ error: "Server error" });
  }
});

//getting results by userID
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid result ID" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM results WHERE results_id = $1",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Result not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching result:", err.stack);
    res.status(500).json({ error: "Server error" });
  }
});

//creating new results within database
router.post('/', async (req, res) => {
  const { results_name, description, status, leading_staff, user_id } = req.body;

  if (!results_name || !user_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    //inserting new result into database
    const result = await pool.query(
      `
      INSERT INTO results (results_name, description, status, leading_staff, user_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [results_name, description, status, leading_staff, user_id]
    );

    const newResult = result.rows[0];

    //getting user email and name for email notification
    const userResult = await pool.query(
      `SELECT user_email, user_fname FROM users WHERE user_id = $1`,
      [user_id]
    );

    const user = userResult.rows[0];

    //sending the email
    if (user && user.user_email) {
      try {
        await sendEmailResultsReady(user.user_email, user.user_fname);
      } catch (emailErr) {
        console.error("Email failed:", emailErr);
      }
    }

    res.status(201).json(newResult);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//updating results within database
router.put("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { results_name, description, status, leading_staff } = req.body;

  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid result ID" });
  }

  if (status && !ALLOWED_STATUS.includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  try {
    const result = await pool.query(
      `UPDATE results
       SET
         results_name = COALESCE($1, results_name),
         description = COALESCE($2, description),
         status = COALESCE($3::result_status, status),
         leading_staff = COALESCE($4, leading_staff)
       WHERE results_id = $5
       RETURNING *`,
      [
        results_name?.trim() || null,
        description ?? null,
        status || null,
        leading_staff?.trim() || null,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Result not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating result:", err.stack);
    res.status(500).json({ error: "Server error" });
  }
});

//deleting results within database
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid result ID" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM results WHERE results_id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Result not found" });
    }

    res.json({ message: "Deleted successfully", result: result.rows[0] });
  } catch (err) {
    console.error("Error deleting result:", err.stack);
    res.status(500).json({ error: "Server error" });
  }
});

//getting results by user ID
router.get("/user/:user_id", async (req, res) => {
  const user_id = parseInt(req.params.user_id, 10);

  if (!isValidId(user_id)) {
    return res.status(400).json({ error: "Invalid user_id" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM results WHERE user_id = $1 ORDER BY creation_time DESC",
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching user results:", err.stack);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;