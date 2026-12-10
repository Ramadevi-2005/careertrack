require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const applicationRoutes = require('./routes/applicationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from the React app (CLIENT_URL can hold several comma-separated origins)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'CareerTrack API is running' });
});

app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// These two must stay last
app.use(notFound);
app.use(errorHandler);

// Only start accepting requests once the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
