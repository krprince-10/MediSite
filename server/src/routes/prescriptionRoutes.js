const express = require('express');
const Prescription = require('../models/Prescription');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadPrescription } = require('../middleware/upload');

const router = express.Router();

// POST /api/prescriptions (Authenticated multipart upload)
router.post('/', protect, uploadPrescription.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a JPG, PNG, WEBP image or PDF prescription.' });
    }
    const { patientName, phone, pinCode, preference, notes } = req.body;
    const rx = await Prescription.create({
      user: req.user._id,
      patientName: String(patientName || req.user.name).trim(),
      phone: String(phone || req.user.phone).trim(),
      pinCode: String(pinCode || '811214').trim(),
      preference: ['pickup', 'delivery', 'quote_only'].includes(preference) ? preference : 'pickup',
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileUrl: `/uploads/${req.file.filename}`,
      notes: String(notes || '').slice(0, 400),
      status: 'submitted',
    });

    res.status(201).json({ prescription: rx });
  } catch (err) {
    next(err);
  }
});

// GET /api/prescriptions/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
});

// GET /api/prescriptions (Admin)
router.get('/', protect, adminOnly, async (_req, res, next) => {
  try {
    const prescriptions = await Prescription.find()
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/prescriptions/:id (Admin review / quote)
router.patch('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, estimatedTotal, pharmacistNote } = req.body;
    const updates = {};
    if (['submitted', 'reviewing', 'quoted', 'fulfilled', 'rejected'].includes(status)) {
      updates.status = status;
    }
    if (estimatedTotal !== undefined && estimatedTotal !== '') {
      updates.estimatedTotal = Number(estimatedTotal);
    }
    if (pharmacistNote !== undefined) {
      updates.pharmacistNote = String(pharmacistNote).slice(0, 400);
    }
    const rx = await Prescription.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!rx) return res.status(404).json({ message: 'Prescription not found.' });
    res.json({ prescription: rx });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
