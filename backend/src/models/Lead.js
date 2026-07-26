const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    studioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Studio",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    eventDate: {
      type: String,
      default: "",
    },
    eventType: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    budget: {
      type: Number,
      default: 0,
    },
    source: {
      type: String,
      enum: ["website", "widget", "manual"],
      default: "manual",
    },
    status: {
      type: String,
      enum: ["New Lead", "Contacted", "Proposal Sent", "Negotiation", "Booked", "Completed"],
      default: "New Lead",
      index: true,
    },
    notes: {
      type: String,
      default: "",
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Lead", leadSchema);
