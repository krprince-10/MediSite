const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
    drugCode: { type: String, required: true },
    name: { type: String, required: true },
    packSize: { type: String, required: true },
    requiresPrescription: { type: Boolean, default: false },
    unitPrice: { type: Number, required: true, min: 0 },
    brandedUnitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
    lineSavings: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true, validate: (v) => v.length > 0 },
    fulfillmentType: { type: String, enum: ['pickup', 'delivery'], required: true },
    shippingAddress: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      line1: { type: String, default: 'Store Pickup — Rampur Basti, Jamalpur' },
      city: { type: String, default: 'Jamalpur' },
      district: { type: String, default: 'Munger' },
      state: { type: String, default: 'Bihar' },
      pinCode: { type: String, default: '811214' },
    },
    prescriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription', default: null },
    requiresPrescriptionVerification: { type: Boolean, default: false },
    paymentMethod: { type: String, enum: ['COD', 'UPI_AT_STORE', 'PAY_AT_COUNTER'], default: 'COD' },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    subtotal: { type: Number, required: true, min: 0 },
    brandedTotal: { type: Number, required: true, min: 0 },
    totalSavings: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0, default: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    notes: { type: String, default: '', maxlength: 400 },
    status: {
      type: String,
      enum: ['placed', 'verified', 'packed', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'placed',
      index: true,
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
