const express = require('express');
const cors = require('cors');
const partsRoutes = require('./routes/partsRoutes');
const bomRoutes = require('./routes/bomRoutes');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/parts', partsRoutes);
app.use('/bom', bomRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Part Master API' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'production' ? {} : err
  });
});

module.exports = app;