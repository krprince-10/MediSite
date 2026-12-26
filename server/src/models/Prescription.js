const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    patientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    pinCode: { type: String, default: "811214", trim: true },
    preference: {
      type: String,
      enum: ["pickup", "delivery", "quote_only"],
      default: "pickup",
    },
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileUrl: { type: String, required: true },
    notes: { type: String, default: "", maxlength: 400 },
    status: {
      type: String,
      enum: ["submitted", "reviewing", "quoted", "fulfilled", "rejected"],
      default: "submitted",
    },
    estimatedTotal: { type: Number, default: null },
    pharmacistNote: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Prescription", prescriptionSchema);
