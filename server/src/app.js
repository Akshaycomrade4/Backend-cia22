// Builds the Express app (kept separate from server.js so tests can use it
// without starting a real server).
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' })); // read JSON bodies (small limit = safer)

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);

// These two must be last
app.use(notFound);
app.use(errorHandler);

module.exports = app;
