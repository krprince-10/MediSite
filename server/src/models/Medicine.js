const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    drugCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    saltComposition: { type: String, required: true, trim: true },
    brandEquivalent: { type: String, default: '', trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Diabetes',
        'Cardiac & BP',
        'Pain & Fever',
        'Gastro',
        'Antibiotics',
        'Vitamins',
        "Women's Care",
        'Respiratory',
        'Thyroid',
        'Devices',
      ],
    },
    dosageForm: { type: String, default: 'Tablet', trim: true },
    packSize: { type: String, required: true, trim: true },
    janAushadhiPrice: { type: Number, required: true, min: 0 },
    brandedPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 50 },
    requiresPrescription: { type: Boolean, default: false },
    description: { type: String, default: '' },
    storageInfo: { type: String, default: 'Store below 30°C in a cool, dry place.' },
    qualityBadge: { type: String, default: 'WHO-GMP & NABL Lab Tested' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

medicineSchema.virtual('savingsAmount').get(function () {
  return Math.max(0, Number((this.brandedPrice - this.janAushadhiPrice).toFixed(2)));
});

medicineSchema.virtual('savingsPercent').get(function () {
  if (!this.brandedPrice || this.brandedPrice <= 0) return 0;
  return Math.max(0, Math.round(((this.brandedPrice - this.janAushadhiPrice) / this.brandedPrice) * 100));
});

medicineSchema.index({ name: 'text', saltComposition: 'text', brandEquivalent: 'text', drugCode: 'text' });
medicineSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);
