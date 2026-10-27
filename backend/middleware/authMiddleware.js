const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    typeof req.headers.authorization === 'string' &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const parts = req.headers.authorization.trim().split(/\s+/);
      if (parts.length < 2 || !parts[1]) {
        return res.status(401).json({
          success: false,
          message: 'Access denied: Malformed authorization token',
        });
      }
      token = parts[1];

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'nexus_super_secret_jwt_key_2026_secure'
      );

      if (!decoded || !decoded.id) {
        return res.status(401).json({
          success: false,
          message: 'Authentication failed: Invalid token payload',
        });
      }

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists or session revoked',
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed: Invalid or expired token',
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: 'Access denied: No authorization token provided',
    });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access forbidden: Administrator privileges required',
    });
  }
};

module.exports = { protect, admin };
