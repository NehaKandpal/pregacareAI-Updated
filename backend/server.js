require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" })); // Allow serving images
app.use(morgan('dev'));

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/health', require('./routes/healthRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/risk', require('./routes/riskRoutes'));
app.use('/api/reminders', require('./routes/reminderRoutes'));
app.use('/api/insights', require('./routes/insightRoutes'));

// Basic SOS endpoint
app.get('/api/sos', (req, res) => {
    // In a real app, this might trigger an SMS/email
    res.json({ message: "SOS Alert triggered successfully. Emergency contacts have been notified." });
});

app.get('/', (req, res) => {
    res.send('PregaCare API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
