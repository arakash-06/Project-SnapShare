const express = require("express");
const multer = require("multer");

const {
  searchPhotos,
} = require("../controllers/faceController");

const router = express.Router();

const upload = multer();

router.get("/test", (req, res) => {
  res.send("Face Route Working");
});

router.post(
  "/search",
  upload.single("image"),
  searchPhotos
);

module.exports = router;