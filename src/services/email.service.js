const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: env.google_email_user,
        clientId: env.client_id,
        clientSecret: env.client_secret,
        refreshToken: env.google_refresh_token,
    },
});

// transporter.verify((error, success) => {
//     if (error) {
//         console.error('Error connecting to email server:', error);
//     } else {
//         console.log('Email server is ready to send messages');
//     }
// });

module.exports = transporter;