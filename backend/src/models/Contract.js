const mongoose = require("mongoose");

const contractSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    studioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Studio",
      required: true,
      index: true,
    },
    quoteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quote",
    },
    title: {
      type: String,
      required: true,
      default: "Photography Services Agreement",
    },
    content: {
      type: String,
      required: true,
    },
    clientSignature: {
      name: { type: String },
      signedAt: { type: Date },
      ipAddress: { type: String },
    },
    ownerSignature: {
      name: { type: String },
      signedAt: { type: Date },
      ipAddress: { type: String },
    },
    status: {
      type: String,
      enum: ["draft", "sent", "signed"],
      default: "draft",
    },
    auditLog: [
      {
        action: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        ipAddress: { type: String },
        details: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Contract", contractSchema);
