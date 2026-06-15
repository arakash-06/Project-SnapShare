const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    photoUrl: {
      type: String,
      required: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    embeddings: {
      type: [[Number]],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Photo",
  photoSchema
);