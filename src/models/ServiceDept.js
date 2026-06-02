const mongoose = require("mongoose");

const serviceDeptSchema = new mongoose.Schema(
  {
    serviceDeptName: {
      type: String,
      required: true,
      maxlength: 250,
    },
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campus",
      required: true,
    },
    description: {
      type: String,
      maxlength: 250,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ccEmailToCsv: {
      type: String,
      maxlength: 250,
    },
    isRequestTitleDisable: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, 
  }
);

module.exports = mongoose.model("ServiceDept", serviceDeptSchema);
