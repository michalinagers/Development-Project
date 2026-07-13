const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db'); 
require('dotenv').config();
const nanoid = require("nanoid");
const sendEmail2FA = require('../ses/sendEmail2FA'); //SES email function
const { redisClient } = require("../routes/redis"); //import redis for storing OTPs


const generate2faCode = nanoid.customAlphabet("1234567890", 6);

//login route - checks email and password, then generates OTP and sends it to user's email
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password)
        return res.status(400).json({ error: "Email and password required" });

    try {
        //fetching user
        const result = await pool.query(
            'SELECT * FROM users WHERE user_email = $1',
            [email]
        );

        if (result.rows.length === 0)
            return res.status(401).json({ error: "Invalid email or password" });

        const user = result.rows[0];

        //validating the password
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match)
            return res.status(401).json({ error: "Invalid email or password" });

        //generating the 2fa code
        const OTP = generate2faCode();

        //saving the 2fa code in redis for 5 minutes, then it will expire automatically
        await redisClient.set(`authcode:${email}`, OTP, { EX: 300 });

        await sendEmail2FA(email, user.user_fname, OTP);

        //debug log
        return res.status(200).json({ message: "2 Factor Authentication code has been sent to your email. Please check your inbox." });

    } catch (err) {
        console.error("LOGIN ERROR:", err);
        return res.status(500).json({ error: "Server error" });
    }
});


router.post("/verify", async (req, res) => {
    const { email, authCode } = req.body;

    if (!email || !authCode)
        return res.status(400).json({ error: "Email and 2FA code required" });

    try {
        //fetching the otp from redis this is for debugging to see if the OTP is being stored and retrieved correctly
        const savedCode = await redisClient.get(`authcode:${email}`);
        console.log(`Verifying OTP for ${email}: submitted=${authCode}, stored=${savedCode}`);

        if (!savedCode)
            return res.status(400).json({ error: "2FA code expired or not found" });

        //comparing submitted 2fa with the one stored in redis
        if (savedCode.trim() !== authCode.trim())
            return res.status(401).json({ error: "Incorrect 2FA code" });

        //if 2fa is correct, delete it from redis to prevent reuse
        await redisClient.del(`authcode:${email}`);
        console.log("OTP verified successfully");

        //fetching user data for JWT and response
        const result = await pool.query(
            `SELECT user_id, user_fname, user_mname, user_lname, user_email, user_dob, user_phone, role_ID
             FROM users WHERE user_email = $1`,
            [email]
        );

        const user = result.rows[0];

        //creating a jwt token for authentication, it will expire in 1 hour
        //this is used for authenticating future requests to protected routes, the token will contain user ID and name for easy access on the frontend
        const token = jwt.sign(
            { userId: user.user_id, name: `${user.user_fname} ${user.user_mname} ${user.user_lname}` },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        const query = `
        SELECT u.*, p.gender, p.nhs_no
        FROM users u
        LEFT JOIN patient_details p ON u.user_id = p.user_id
        WHERE u.user_email = $1
        `;


        const result2 = await pool.query(query, [email]); 

        const query2 = `
        SELECT u.*, 
        s.department, 
        s.job_id,
        j.job_name
        
        FROM users u
        LEFT JOIN staff_details s 
        ON u.user_id = s.user_id
        LEFT JOIN jobs j 
        ON s.job_id = j.job_id
        WHERE u.user_email = $1
        `;

        const result3 = await pool.query(query2, [email]);
        const userData = result2.rows[0];
        const staffData = result3.rows[0];


    
        return res.status(200).json({
        message: 'Login successful',
        token,
        user: {
            user_id: userData.user_id,
            user_fname: userData.user_fname,
            user_mname: userData.user_mname,
            user_lname: userData.user_lname,
            user_email: userData.user_email,
            user_dob: userData.user_dob,
            user_phone: userData.user_phone,
            role_id: userData.role_id,
            gender: userData.gender,
            nhs_no: userData.nhs_no,
            departament: staffData.department,
            job_id: staffData.job_id,


        }
        });

    } catch (err) {
        console.error("VERIFY ERROR:", err);
        return res.status(500).json({ error: "Server error" });
    }
});



module.exports = router;
