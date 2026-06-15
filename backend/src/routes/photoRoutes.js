const express = require("express");

const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

const {
  uploadPhoto,
  getPhotosByEvent,
} = require("../controllers/photoController");

// Upload Photo
router.post(
  "/upload",
  upload.single("photo"),
  uploadPhoto
);

// Get Photos By Event
router.get(
  "/event/:eventId",
  getPhotosByEvent
);

module.exports = router;