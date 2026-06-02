const mongoose = require("mongoose");

const serviceRequestReplySchema = new mongoose.Schema(
  {
    serviceRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequest",
      required: true,
    },

    serviceRequestTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequestType",
    },

    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    replyDescription: {
      type: String,
      maxlength: 250,
      required: true,
    },

    attachmentPath: {
      type: String,
      maxlength: 250,
    },

    attachmentFileOriginalName: {
      type: String,
      maxlength: 250,
    },

    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequestStatus",
      required: true,
    },

    statusDateTime: {
      type: Date,
      required: true,
    },

    statusByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    statusDescription: {
      type: String,
      maxlength: 250,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", 
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ServiceRequestReply",
  serviceRequestReplySchema
);
