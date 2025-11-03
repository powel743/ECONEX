const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '') || req.query.token;
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.currentUser = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    console.error('auth error', err);
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;
