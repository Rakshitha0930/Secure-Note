const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Routes Configuration (Placeholder for now)
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Import Routes
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const cron = require('node-cron');
const Note = require('./models/Note');
const setupCronJobs = require('./cron');

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Start Email Reminder Cron
setupCronJobs();

// Cron Job: Delete notes in trash older than 7 days
cron.schedule('0 0 * * *', async () => {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    try {
        const result = await Note.deleteMany({
            isDeleted: true,
            deletedAt: { $lt: sevenDaysAgo }
        });
        console.log(`Cron Job: Deleted ${result.deletedCount} old trash notes.`);
    } catch (error) {
        console.error('Cron Job Error:', error);
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
