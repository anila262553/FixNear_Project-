const mongoose = require('mongoose');
const providerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  service: { type: String, required: true }, 
  city: { type: String, required: true },    
  phone: { type: String },
  experience: { type: String },
  rating: { type: Number, default: 5 },
  description: { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Provider', providerSchema);