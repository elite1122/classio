/**
 * Staff Authentication Controller
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const authRepo = require('./auth.repository');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          message: 'Both username and password are required.'
        }
      });
    }

    const user = await authRepo.findByUsername(username);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username or password.'
        }
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_INACTIVE',
          message: 'This account has been deactivated. Please contact administrator.'
        }
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username or password.'
        }
      });
    }

    const tokenPayload = {
      id: user._id ? user._id.toString() : user.id,
      username: user.username,
      role: user.role,
      fullName: user.fullName
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn || '7d'
    });

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: tokenPayload.id,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
          phone: user.phone || ''
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  getMe
};
