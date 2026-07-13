//https://www.makeuseof.com/nodejs-bcrypt-hash-verify-salt-password/?utm_source=chatgpt.com

const bcrypt = require('bcrypt');
const pool = require('./config/db');
//higher salt rounds means more secure but slower, so 10 for demonstration purposes
const SALT_ROUNDS = 10;

async function hashAllPasswords() {
    try {
        //fetching all users from the database
        const result = await pool.query('SELECT user_id, password_hash FROM users');
        const users = result.rows;

        for (let user of users) {
            const plainPassword = user.password_hash; //currently stored as plain text

            //skipping if the password has already been hashed
            if (plainPassword.startsWith('$2b$')) { 
                console.log(`Password for user_id ${user.user_id} is already hashed. Skipping.`);
                continue;
            }

            //hashing password using bcrypt
            //salt is generated internally by bcrypt
            const hash = await bcrypt.hash(plainPassword, SALT_ROUNDS);

            //updating the database with the hashed password
            await pool.query(
                'UPDATE users SET password_hash = $1 WHERE user_id = $2',
                [hash, user.user_id]
            );

            console.log(`Hashed password for user_id ${user.user_id}`);
        }

        console.log('All passwords hashed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error hashing passwords:', err);
        process.exit(1);
    }
}

hashAllPasswords();
