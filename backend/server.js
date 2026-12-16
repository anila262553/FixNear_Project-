const express = require('express');
const cors = require('cors');
require('dotenv').config(); // .env file se variables read karne ke liye
const connectDB = require('./config/db'); // db.js file ko import kiya

const app = express();

// Database Connect Karein
connectDB();

// Middlewares
app.use(cors());
app.use(express.json()); // JSON data read karne ke liye
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/providers', require('./routes/providerRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Basic Route (Test karne ke liye)
app.get('/', (req, res) => {
  res.send('Backend Server is running successfully! 🚀');
});

// Server Start Karein
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});