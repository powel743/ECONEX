// backend/models/WasteRequest.js
const mongoose = require('mongoose');

const wasteRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    wasteType: {
      type: String,
      required: true,
      enum: ['plastic', 'metal', 'glass', 'paper', 'organic', 'other'],
    },
    quantity: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'collected', 'rejected'],
      default: 'pending',
    },
    pickupDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WasteRequest', wasteRequestSchema);
