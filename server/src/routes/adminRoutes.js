const express = require('express');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const Prescription = require('../models/Prescription');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (_req, res, next) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      totalMedicines,
      lowStockMedicines,
      pendingPrescriptions,
      totalCustomers,
      revenueAgg,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['placed', 'verified', 'packed'] } }),
      Medicine.countDocuments({ isActive: true }),
      Medicine.countDocuments({ isActive: true, stock: { $lte: 15 } }),
      Prescription.countDocuments({ status: { $in: ['submitted', 'reviewing'] } }),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$grandTotal' },
            savingsDelivered: { $sum: '$totalSavings' },
          },
        },
      ]),
    ]);

    const financials = revenueAgg[0] || { revenue: 0, savingsDelivered: 0 };

    res.json({
      totalOrders,
      pendingOrders,
      totalMedicines,
      lowStockMedicines,
      pendingPrescriptions,
      totalCustomers,
      revenue: Number(financials.revenue.toFixed(2)),
      savingsDelivered: Number(financials.savingsDelivered.toFixed(2)),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
