const express = require('express');
const mongoose = require('mongoose');
const Medicine = require('../models/Medicine');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/medicines?q=&category=&rx=&sort=&featured=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const {
      q = '',
      category = '',
      rx = '',
      sort = 'savings',
      featured = '',
      includeInactive = '',
      page = '1',
      limit = '24',
    } = req.query;

    const filter = includeInactive === 'true' ? {} : { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (rx === 'true') filter.requiresPrescription = true;
    if (rx === 'false') filter.requiresPrescription = false;
    if (featured === 'true') filter.isFeatured = true;

    const trimmed = String(q).trim();
    if (trimmed) {
      const safe = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [
        { name: regex },
        { saltComposition: regex },
        { brandEquivalent: regex },
        { drugCode: regex },
        { category: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));

    let sortObj = { isFeatured: -1, createdAt: -1 };
    if (sort === 'price-asc') sortObj = { janAushadhiPrice: 1 };
    if (sort === 'price-desc') sortObj = { janAushadhiPrice: -1 };
    if (sort === 'name') sortObj = { name: 1 };
    if (sort === 'stock') sortObj = { stock: 1 };

    let docs = await Medicine.find(filter).sort(sortObj);

    // Computed savings sort in JS for clean accuracy
    if (sort === 'savings') {
      docs = docs.sort((a, b) => b.savingsPercent - a.savingsPercent);
    }

    const total = docs.length;
    const start = (pageNum - 1) * limitNum;
    const items = docs.slice(start, start + limitNum);

    res.json({
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/medicines/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Medicine.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { count: -1, name: 1 } },
    ]);
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// GET /api/medicines/:id
router.get('/:id', async (req, res, next) => {
  try {
    const identifier = String(req.params.id).trim();
    const medicine = mongoose.isValidObjectId(identifier)
      ? await Medicine.findById(identifier)
      : await Medicine.findOne({ drugCode: identifier.toUpperCase() });
    if (!medicine || !medicine.isActive) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }
    const related = await Medicine.find({
      category: medicine.category,
      _id: { $ne: medicine._id },
      isActive: true,
    }).limit(4);
    res.json({ medicine, related });
  } catch (err) {
    next(err);
  }
});

// POST /api/medicines (Admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ medicine });
  } catch (err) {
    next(err);
  }
});

// PUT /api/medicines/:id (Admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/medicines/:id (Admin soft-delete)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }
    res.json({ message: 'Medicine archived.', medicine });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
