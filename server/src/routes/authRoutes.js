const express = require('express');
const User = require('../models/User');
const { protect, signToken } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone,
    email: user.email || '',
    role: user.role,
    defaultAddress: user.defaultAddress,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, phone, email, password, defaultAddress } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Name, 10-digit mobile number, and password are required.' });
    }
    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    const existing = await User.findOne({ phone: cleanPhone });
    if (existing) {
      return res.status(409).json({ message: 'An account with this mobile number already exists. Please log in.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      phone: cleanPhone,
      email: email ? String(email).trim().toLowerCase() : undefined,
      password: String(password),
      defaultAddress: {
        label: 'Home',
        line1: defaultAddress?.line1 || '',
        city: defaultAddress?.city || 'Jamalpur',
        district: defaultAddress?.district || 'Munger',
        state: defaultAddress?.state || 'Bihar',
        pinCode: /^\d{6}$/.test(defaultAddress?.pinCode || '') ? defaultAddress.pinCode : '811214',
      },
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { phone, email, password } = req.body;
    if ((!phone && !email) || !password) {
      return res.status(400).json({ message: 'Enter your mobile number (or email) and password.' });
    }

    let query;
    if (phone) {
      const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
      query = { phone: cleanPhone };
    } else {
      query = { email: String(email).trim().toLowerCase() };
    }

    const user = await User.findOne(query).select('+password');
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid login credentials.' });
    }

    const token = signToken(user._id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, email, defaultAddress } = req.body;
    if (name) req.user.name = String(name).trim();
    if (email !== undefined) req.user.email = email ? String(email).trim().toLowerCase() : undefined;
    if (defaultAddress && typeof defaultAddress === 'object') {
      req.user.defaultAddress = {
        label: defaultAddress.label || 'Home',
        line1: defaultAddress.line1 || '',
        city: defaultAddress.city || 'Jamalpur',
        district: defaultAddress.district || 'Munger',
        state: defaultAddress.state || 'Bihar',
        pinCode: /^\d{6}$/.test(defaultAddress.pinCode || '') ? defaultAddress.pinCode : '811214',
      };
    }
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
