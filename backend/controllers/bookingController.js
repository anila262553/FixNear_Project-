const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
  try {
    const { customerName, customerEmail, providerId, service, city, details } = req.body;

    if (!customerName || !customerEmail || !providerId || !service || !city || !details) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newBooking = await Booking.create({
      customerName,
      customerEmail,
      providerId,
      service,
      city,
      details
    });

    res.status(201).json({ message: 'Booking request submitted successfully', booking: newBooking });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};