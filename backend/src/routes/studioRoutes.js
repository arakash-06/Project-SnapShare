const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createStudio,
  getAllStudios,
  getStudioById,
  updateStudio,
  deleteStudio,
  getPublicStudios,
  getPublicStudioById,
} = require("../controllers/studioController");

router.get("/public/:id", getPublicStudioById);
router.get("/public", authenticateUser, getPublicStudios);

router.post(
  "/",
  authenticateUser,
  authorizeRoles("platform_admin"),
  createStudio
);

router.get(
  "/",
  authenticateUser,
  authorizeRoles("platform_admin"),
  getAllStudios
);

router.get("/:id", authenticateUser, getStudioById);

router.patch("/:id", authenticateUser, updateStudio);

router.delete(
  "/:id",
  authenticateUser,
  authorizeRoles("platform_admin"),
  deleteStudio
);

module.exports = router;
