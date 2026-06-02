const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campus",
    },

    serviceDeptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceDept",
    },

    designation: {
      type: String,
      trim: true,
    },

    mobile: {
      type: String,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Staff", staffSchema);
