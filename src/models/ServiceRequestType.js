const mongoose = require("mongoose");

const serviceRequestTypeSchema = new mongoose.Schema(
  {
    serviceTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceType",
      required: true,
    },

    serviceDeptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceDept",
      required: true,
    },

    serviceRequestTypeName: {
      type: String,
      required: true,
      maxlength: 250,
    },

    description: {
      type: String,
      maxlength: 250,
    },

    sequence: {
      type: Number,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestTotal: {
      type: Number,
      default: 0,
    },

    requestPending: {
      type: Number,
      default: 0,
    },

    requestClosed: {
      type: Number,
      default: 0,
    },

    requestCancelled: {
      type: Number,
      default: 0,
    },

    isVisibleResource: {
      type: Boolean,
      default: true,
    },

    defaultPriorityLevel: {
      type: String,
      maxlength: 50,
    },

    reminderDaysAfterAssignment: {
      type: Number,
    },

    isMandatoryResource: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "ServiceRequestType",
  serviceRequestTypeSchema
);
