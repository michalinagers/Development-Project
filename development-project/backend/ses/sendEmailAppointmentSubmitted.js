//Sending email using AWS SES when an appointment has been submitted by a consumer/staff for a patient
//https://www.youtube.com/watch?v=uv6O22OLFoU
//import AWS SDK
const AWS = require('aws-sdk');
require('dotenv').config();

const SES_CONFIG = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
};

//configure AWS SDK
AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

const AWS_SES = new AWS.SES(SES_CONFIG);

const sendEmailAppointmentSubmitted = async (recipientEmail, name, appointment_name, app_date, app_time, location) => {

    let emailParams = {
        Source: process.env.AWS_SES_SENDER,
        Destination: {
            ToAddresses: [recipientEmail]
        },
        Message: {
            Subject: {
            Data: 'Appointment Confirmation'
            },
            Body: {
            Text: {
                Data: `Dear ${name},

        Your appointment has been successfully booked.

        Appointment Details:
        Name: ${appointment_name}
        Date: ${app_date}
        Time: ${app_time}
        Location: ${location}

        Please ensure you arrive 10 minutes early.

        If the appointment is no longer suitable, or you need to reschedule, please contact us.

        Best regards,
        Breast Cancer Diagnosis Team`
            }
            }
        }
        };

    try {
        await AWS_SES.sendEmail(emailParams).promise();
        console.log(`Email sent to ${recipientEmail}`);
    } catch (error) {
        console.error(`Error sending email to ${recipientEmail}:`, error);
    }

}

//to export the function for use in other pages
module.exports = sendEmailAppointmentSubmitted;
