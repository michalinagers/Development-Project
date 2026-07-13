const AWS = require('aws-sdk');
require('dotenv').config();

//configure AWS SDK
AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

//create SES service object
const AWS_SES = new AWS.SES();

//function to send 2FA email
const sendEmail2FA = async (recipientEmail, name, otp) => {

    const emailDetails = {
        Source: process.env.AWS_SES_SENDER,
        Destination: {
            ToAddresses: [recipientEmail]
        },
        Message: {
            Subject: { Data: "2 Factor Authentication Code" },
            Body: {
                Text: {
                    Data: `Dear ${name},\n\nYour 2FA code is: ${otp}\n\nBest regards,\nBreast Diagnosis Centre Team`
                }
            }
        }
    };

    //send the email
    try {
        await AWS_SES.sendEmail(emailDetails).promise();
        console.log(`Email sent to ${recipientEmail} with OTP ${otp}`);
    } catch (error) {
        console.error(`Error sending to ${recipientEmail}:`, error);
    }
};

//export the function for use in other files
module.exports = sendEmail2FA;
