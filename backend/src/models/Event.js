const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    studioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Studio",
      default: null,
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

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

    eventHallName: {
      type: String,
    },

    eventDescription: {
      type: String,
    },

    brideName: {
      type: String,
    },

    groomName: {
      type: String,
    },

    clientPhone: {
      type: String,
      required: true,
    },

    clientEmail: {
      type: String,
    },

    shareLink: {
      type: String,
    },

    qrCodeUrl: {
      type: String,
    },

    assignedManagerIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    assignedStaffIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", eventSchema);
