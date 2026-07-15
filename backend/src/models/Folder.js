const mongoose = require("mongoose");

const folderSchema = new mongoose.Schema(
  {
    studioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Studio",
      default: null,
      index: true,
    },

    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    folderName: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    coverImageUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

folderSchema.index({ eventId: 1, folderName: 1 }, { unique: true });

module.exports = mongoose.model("Folder", folderSchema);
