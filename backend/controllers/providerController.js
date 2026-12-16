const Provider = require('../models/Provider');
exports.getProviders = async (req, res) => {
  try {
    const { city, service } = req.query;
    let query = {};
    if (city) query.city = { $regex: new RegExp(city, 'i') }; 
    if (service) query.service = { $regex: new RegExp(service, 'i') };
    const providers = await Provider.find(query);
    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};