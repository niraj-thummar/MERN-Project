const mongoose = require("mongoose");

const serviceRequestSchema = new mongoose.Schema(
  {
    serviceRequestNo: {
      type: String,
      required: true,
      unique: true,
    },

    serviceRequestTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequestType",
      required: false,
    },

    title: {
      type: String,
      maxlength: 500,
    },

    description: {
      type: String,
      maxlength: 2000,
      required: true,
    },

    priorityLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequestStatus",
      required: true,
    },

    statusDateTime: {
      type: Date,
    },

    assignedToUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    assignedDateTime: {
      type: Date,
    },

    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    approvalRemark: {
      type: String,
      maxlength: 1000,
    },

    approvedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    approvalDateTime: {
      type: Date,
    },

    attachmentPaths: [
      {
        type: String,
        maxlength: 250,
      },
    ],

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", 
      required: true,
    },

    serviceDeptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceDept",
    },

    requestorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
  },
  {
    timestamps: true, 
  }
);

module.exports = mongoose.model("ServiceRequest", serviceRequestSchema);
