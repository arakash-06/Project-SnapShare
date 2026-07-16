const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");

const {
  register,
  login,
  profile,
  bootstrapPlatformAdmin,
} = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.post("/bootstrap", bootstrapPlatformAdmin);
router.get("/profile", authenticateUser, profile);

module.exports = router;
