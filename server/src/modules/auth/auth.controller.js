/**
 * Staff & Customer Authentication Controller
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const authRepo = require('./auth.repository');

async function login(req, res, next) {
  try {
    const { username, phone, identifier, password } = req.body;
    const loginIdentifier = username || phone || identifier;

    if (!loginIdentifier || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          message: 'Both username/phone and password are required.'
        }
      });
    }

    const user = await authRepo.findByUsernameOrPhone(loginIdentifier);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username, phone number, or password.'
        }
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_INACTIVE',
          message: 'This account has been deactivated. Please contact restaurant administration.'
        }
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid username, phone number, or password.'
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
          phone: user.phone || '',
          email: user.email || ''
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

async function register(req, res, next) {
  try {
    const { fullName, phone, email, password } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'NAME_REQUIRED', message: 'Full name is required.' }
      });
    }

    const cleanPhone = phone ? String(phone).replace(/[-\s]/g, '').trim() : '';
    if (!cleanPhone || !/^(?:\+88|88)?01[3-9]\d{8}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PHONE', message: 'Please provide a valid 11-digit Bangladeshi mobile number (e.g. 017XXXXXXXX).' }
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        error: { code: 'PASSWORD_TOO_SHORT', message: 'Password must be at least 6 characters long.' }
      });
    }

    // Check if phone already registered
    const existing = await authRepo.findByUsernameOrPhone(cleanPhone);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'PHONE_EXISTS', message: 'An account with this phone number already exists. Please log in.' }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const username = `user_${cleanPhone.slice(-6)}`;

    const userDoc = {
      id: userId,
      username,
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: email ? String(email).trim().toLowerCase() : '',
      role: 'Customer',
      passwordHash,
      isActive: true
    };

    const created = await authRepo.createUser(userDoc);

    const tokenPayload = {
      id: created._id ? created._id.toString() : created.id,
      username: created.username,
      role: created.role,
      fullName: created.fullName
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn || '7d'
    });

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: tokenPayload.id,
          username: created.username,
          fullName: created.fullName,
          role: created.role,
          phone: created.phone,
          email: created.email
        }
      },
      message: 'Account registered successfully.'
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
  register,
  getMe
};
