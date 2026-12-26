const express = require('express');
const crypto = require('crypto');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const STORE_INFO = require('../config/storeInfo');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_STATUSES = new Set([
  'placed',
  'verified',
  'packed',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `JAK-${datePart}-${rand}`;
}

// POST /api/orders (Customer creates order — prices computed strictly on server)
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      items,
      fulfillmentType = 'pickup',
      shippingAddress,
      paymentMethod = 'COD',
      prescriptionId = null,
      notes = '',
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }
    if (!['pickup', 'delivery'].includes(fulfillmentType)) {
      return res.status(400).json({ message: 'Invalid fulfillment type.' });
    }

    const orderItems = [];
    let subtotal = 0;
    let brandedTotal = 0;
    let requiresPrescriptionVerification = false;
    const decremented = [];

    try {
      for (const reqItem of items) {
        const qty = parseInt(reqItem.quantity, 10);
        if (!reqItem.medicineId || !Number.isInteger(qty) || qty < 1 || qty > 50) {
          throw Object.assign(new Error('Invalid medicine quantity in cart.'), { statusCode: 400 });
        }

        // Atomic conditional stock decrement
        const med = await Medicine.findOneAndUpdate(
          { _id: reqItem.medicineId, isActive: true, stock: { $gte: qty } },
          { $inc: { stock: -qty } },
          { new: true }
        );

        if (!med) {
          const exists = await Medicine.findById(reqItem.medicineId);
          const msg = exists
            ? `Insufficient stock for ${exists.name} (available: ${exists.stock}).`
            : 'One of the medicines in your cart is no longer available.';
          throw Object.assign(new Error(msg), { statusCode: 409 });
        }

        decremented.push({ id: med._id, qty });

        const lineTotal = Number((med.janAushadhiPrice * qty).toFixed(2));
        const lineBranded = Number((med.brandedPrice * qty).toFixed(2));
        const lineSavings = Math.max(0, Number((lineBranded - lineTotal).toFixed(2)));

        subtotal += lineTotal;
        brandedTotal += lineBranded;
        if (med.requiresPrescription) requiresPrescriptionVerification = true;

        orderItems.push({
          medicine: med._id,
          drugCode: med.drugCode,
          name: med.name,
          packSize: med.packSize,
          requiresPrescription: med.requiresPrescription,
          unitPrice: med.janAushadhiPrice,
          brandedUnitPrice: med.brandedPrice,
          quantity: qty,
          lineTotal,
          lineSavings,
        });
      }
    } catch (err) {
      // Roll back any already-decremented stock items
      for (const d of decremented) {
        await Medicine.findByIdAndUpdate(d.id, { $inc: { stock: d.qty } });
      }
      throw err;
    }

    subtotal = Number(subtotal.toFixed(2));
    brandedTotal = Number(brandedTotal.toFixed(2));
    const totalSavings = Math.max(0, Number((brandedTotal - subtotal).toFixed(2)));

    const isDelivery = fulfillmentType === 'delivery';
    const deliveryFee = isDelivery && subtotal < STORE_INFO.delivery.freeAbove ? STORE_INFO.delivery.standardFee : 0;
    const grandTotal = Number((subtotal + deliveryFee).toFixed(2));

    const cleanAddress = {
      name: String(shippingAddress?.name || req.user.name).trim(),
      phone: String(shippingAddress?.phone || req.user.phone).trim(),
      line1: isDelivery
        ? String(shippingAddress?.line1 || '').trim()
        : `Store Pickup — ${STORE_INFO.fullAddress}`,
      city: isDelivery ? String(shippingAddress?.city || 'Jamalpur').trim() : STORE_INFO.city,
      district: isDelivery ? String(shippingAddress?.district || 'Munger').trim() : STORE_INFO.district,
      state: isDelivery ? String(shippingAddress?.state || 'Bihar').trim() : STORE_INFO.state,
      pinCode: isDelivery ? String(shippingAddress?.pinCode || '811214').trim() : STORE_INFO.pinCode,
    };

    if (isDelivery && !cleanAddress.line1) {
      for (const d of decremented) {
        await Medicine.findByIdAndUpdate(d.id, { $inc: { stock: d.qty } });
      }
      return res.status(400).json({ message: 'Please enter a delivery street/locality address.' });
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      fulfillmentType,
      shippingAddress: cleanAddress,
      prescriptionId: prescriptionId || null,
      requiresPrescriptionVerification,
      paymentMethod: ['COD', 'UPI_AT_STORE', 'PAY_AT_COUNTER'].includes(paymentMethod)
        ? paymentMethod
        : isDelivery
          ? 'COD'
          : 'PAY_AT_COUNTER',
      subtotal,
      brandedTotal,
      totalSavings,
      deliveryFee,
      grandTotal,
      notes: String(notes || '').slice(0, 400),
      status: 'placed',
      statusHistory: [
        {
          status: 'placed',
          note: isDelivery
            ? 'Order received by Jamalpur Kendra. Pending pharmacist confirmation.'
            : 'Pickup order placed for Rampur Basti, Jamalpur counter.',
        },
      ],
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my (Logged-in customer's orders)
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (Admin all orders)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name phone email')
      .populate('prescriptionId', 'fileUrl originalName status')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id (Owner or Admin)
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name phone email')
      .populate('prescriptionId', 'fileUrl originalName status pharmacistNote');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    const isOwner = order.user && String(order.user._id || order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:id/cancel (Owner before dispatch/pickup, restores stock)
router.post('/:id/cancel', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    const isOwner = String(order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }
    if (!['placed', 'verified'].includes(order.status) && req.user.role !== 'admin') {
      return res.status(400).json({ message: 'Orders already packed or dispatched cannot be cancelled online.' });
    }
    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Order is already cancelled.' });
    }

    for (const item of order.items) {
      await Medicine.findByIdAndUpdate(item.medicine, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: req.body?.reason || (req.user.role === 'admin' ? 'Cancelled by store admin.' : 'Cancelled by customer.'),
    });
    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (Admin update workflow status / payment status)
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, note = '', paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (status) {
      if (!ALLOWED_STATUSES.has(status)) {
        return res.status(400).json({ message: 'Invalid order status.' });
      }
      if (status === 'cancelled' && order.status !== 'cancelled') {
        for (const item of order.items) {
          await Medicine.findByIdAndUpdate(item.medicine, { $inc: { stock: item.quantity } });
        }
      }
      order.status = status;
      order.statusHistory.push({ status, note: String(note || `Status updated to ${status.replace(/_/g, ' ')}`) });
      if (status === 'delivered') {
        order.paymentStatus = 'paid';
      }
    }

    if (paymentStatus && ['pending', 'paid'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
