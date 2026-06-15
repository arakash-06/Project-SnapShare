const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    eventName: {
      type: String,
      required: true,
    },

    eventDate: {
      type: String,
    },

    eventLocation: {
      type: String,
    },

    eventDescription: {
      type: String,
    },

    qrCodeUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Event",
  eventSchema
);