const mongoose = require("mongoose");

const serviceRequestStatusSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      maxlength: 250
    },

    systemName: {
      type: String,
      required: true,
      maxlength: 100
    },

    sequence: {
      type: Number
    },

    description: {
      type: String,
      maxlength: 250
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    cssClass: {
      type: String,
      maxlength: 250
    },

    isOpen: {
      type: Boolean,
      default: true
    },

    isNoFurtherActionRequired: {
      type: Boolean,
      default: false
    },

    isAllowedForTechnician: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "ServiceRequestStatus",
  serviceRequestStatusSchema
);
