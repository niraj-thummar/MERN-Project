const mongoose = require("mongoose");

const serviceTypeSchema = new mongoose.Schema(
  {
    serviceTypeName: {
      type: String,
      required: true,
      maxlength: 250
    },

    description: {
      type: String,
      maxlength: 250
    },

    sequence: {
      type: Number
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isForStaff: {
      type: Boolean,
      default: false
    },

    isForStudent: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: {
      createdAt: "created",
      updatedAt: "modified"
    }
  }
);

module.exports = mongoose.model("ServiceType", serviceTypeSchema);
