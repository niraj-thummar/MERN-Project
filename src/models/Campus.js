const mongoose = require("mongoose");

const campusSchema = new mongoose.Schema(
  {
    campusName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    location: {
      type: String,
      trim: true,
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

module.exports = mongoose.model("Campus", campusSchema);
