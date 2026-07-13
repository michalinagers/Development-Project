//Sending email using AWS SES when results are available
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

const sendEmailResultsReady = async (recipientEmail, name) => {

    let emailParams = {
        Source: process.env.AWS_SES_SENDER,
        Destination: {
            ToAddresses: [recipientEmail]
        },
        Message: {
            Subject: {
            Data: 'Results Available'
            },
            Body: {
            Text: {
                Data: `Dear ${name},

        Your results are now available.

        Please log in to your account to view the details.

        If you have any questions or concerns about your results, please do not hesitate to contact us.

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
module.exports = sendEmailResultsReady;
