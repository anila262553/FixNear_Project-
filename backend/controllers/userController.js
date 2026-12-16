const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. Naya User Register Karne Ka Function
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check karein ke user pehle se to nahi hai
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Password ko encrypt (hash) karein
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Naya user database mein save karein
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        message: 'User registered successfully'
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 2. User Login Karne Ka Function
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check karein ke user database mein hai ya nahi
    const user = await User.findOne({ email });

    // Agar user mil jaye aur password match ho jaye
    if (user && (await bcrypt.compare(password, user.password))) {
      // Token generate karein (Login rakhne ke liye)
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });

      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: token,
        message: 'Login successful'
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};