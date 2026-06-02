const mongoose = require("mongoose");

const serviceDeptPersonSchema = new mongoose.Schema(
  {
    serviceDeptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceDept",
      required: true
    },

    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: true
    },

    staffName: {
      type: String,
      required: true
    },

    fromDate: {
      type: Date,
      required: true
    },

    toDate: {
      type: Date,
      default: null
    },

    description: {
      type: String,
      maxlength: 250
    },

    isHODStaff: {
      type: Boolean,
      default: false
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ServiceDeptPerson",
  serviceDeptPersonSchema
);
