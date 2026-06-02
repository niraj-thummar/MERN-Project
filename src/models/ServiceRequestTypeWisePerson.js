const mongoose = require("mongoose");

const serviceRequestTypeWisePersonSchema = new mongoose.Schema(
  {
    serviceRequestTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequestType",
      required: true,
    },

    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", 
      required: true,
    },

    staffName: {
      type: String,
    },

    fromDate: {
      type: Date,
      required: true,
    },

    toDate: {
      type: Date,
    },

    description: {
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
  "ServiceRequestTypeWisePerson",
  serviceRequestTypeWisePersonSchema
);
