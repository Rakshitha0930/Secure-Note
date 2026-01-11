const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // If SMTP credentials are missing, log the email to console (mocking)
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        console.log('--- MOCK EMAIL START ---');
        console.log(`To: ${options.email}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Message: ${options.message}`);
        console.log('--- MOCK EMAIL END ---');
        return;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    const message = {
        from: `${process.env.FROM_NAME || 'Notes App'} <${process.env.FROM_EMAIL || 'noreply@notesapp.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    try {
        const info = await transporter.sendMail(message);
        console.log('Message sent: %s', info.messageId);
    } catch (error) {
        console.error('Email sending error:', error);
        throw error; // Re-throw to be caught by the controller
    }
};

module.exports = sendEmail;
