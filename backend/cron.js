const cron = require('node-cron');
const Note = require('./models/Note');
const User = require('./models/User'); // Assuming User model exists to get email
const sendEmail = require('./utils/sendEmail');

const setupCronJobs = () => {
    console.log('Scheduler initialized: Checking for reminders every minute.');

    // Run every minute
    cron.schedule('* * * * *', async () => {
        try {
            const now = new Date();
            // Find notes where reminder is due (in the past) and hasn't been reminded yet
            // Also ensure the note is not deleted
            const dueNotes = await Note.find({
                reminder: { $lte: now, $ne: null },
                isReminded: false,
                isDeleted: false
            }).populate('userId'); // Populate user to get email

            if (dueNotes.length > 0) {
                console.log(`Found ${dueNotes.length} due reminders.`);
            }

            for (const note of dueNotes) {
                const user = note.userId;

                if (!user || !user.email) {
                    console.log(`User not found for note ${note._id}`);
                    continue;
                }

                // Send Email
                const message = `
Hello ${user.name},

This is a reminder for your note: "${note.title}".

You set a reminder for: ${new Date(note.reminder).toLocaleString()}

View your note here: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard

Regards,
Secure Note App
                `;

                try {
                    await sendEmail({
                        email: user.email,
                        subject: `Reminder: ${note.title}`,
                        message,
                    });

                    // Mark as reminded
                    note.isReminded = true;
                    await note.save();
                    console.log(`Reminder sent for note: ${note.title}`);
                } catch (emailError) {
                    console.error(`Failed to send email for note ${note._id}:`, emailError.message);
                }
            }
        } catch (error) {
            console.error('Error in cron job:', error);
        }
    });
};

module.exports = setupCronJobs;
