const express = require("express");

const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");
const { optionalAuth } = require("../middleware/authMiddleware");
const {
  denyPlatformAdminStudioOps,
  authorizeStudioTeam,
  authorizeRoles,
} = require("../middleware/permissionMiddleware");

const upload = require("../middleware/uploadMiddleware");

const {
  uploadPhoto,
  getPhotosByEvent,
  getPhotosByFolder,
  getBinPhotosByFolder,
  softDeletePhoto,
  restorePhoto,
  permanentDeletePhoto,
} = require("../controllers/photoController");

router.post(
  "/upload",
  authenticateUser,
  denyPlatformAdminStudioOps,
  authorizeStudioTeam,
  upload.single("photo"),
  uploadPhoto
);

router.get("/folder/:folderId", optionalAuth, getPhotosByFolder);

router.get(
  "/bin/folder/:folderId",
  authenticateUser,
  denyPlatformAdminStudioOps,
  authorizeRoles("studio_owner", "manager", "lead_editor"),
  getBinPhotosByFolder
);

router.get(
  "/event/:eventId",
  authenticateUser,
  authorizeStudioTeam,
  getPhotosByEvent
);

router.patch(
  "/:photoId/restore",
  authenticateUser,
  denyPlatformAdminStudioOps,
  authorizeRoles("studio_owner", "manager", "lead_editor"),
  restorePhoto
);

router.delete(
  "/:photoId/permanent",
  authenticateUser,
  denyPlatformAdminStudioOps,
  authorizeRoles("studio_owner", "manager", "lead_editor"),
  permanentDeletePhoto
);

router.delete(
  "/:photoId",
  authenticateUser,
  denyPlatformAdminStudioOps,
  authorizeRoles("studio_owner", "manager", "lead_editor"),
  softDeletePhoto
);

module.exports = router;
