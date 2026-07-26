const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema(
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
    packageName: {
      type: String,
      required: true,
      default: "Custom Package",
    },
    packagePrice: {
      type: Number,
      required: true,
      default: 0,
    },
    packageDescription: {
      type: String,
      default: "",
    },
    addons: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, default: 1 },
        selected: { type: Boolean, default: false },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "declined"],
      default: "draft",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Quote", quoteSchema);
