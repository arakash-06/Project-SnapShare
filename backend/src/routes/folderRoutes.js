const express = require("express");

const router = express.Router();



const authenticateUser = require("../middleware/authMiddleware");

const { optionalAuth } = require("../middleware/authMiddleware");

const {

  denyPlatformAdminStudioOps,

  authorizeRoles,

} = require("../middleware/permissionMiddleware");



const {

  createFolder,

  getFoldersByEvent,

  getFolderById,

  updateFolderCover,

  deleteFolder,

} = require("../controllers/folderController");



router.post(

  "/create",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  createFolder

);



router.get("/event/:eventId", optionalAuth, getFoldersByEvent);



router.get("/:folderId", optionalAuth, getFolderById);



router.patch(

  "/:folderId/cover",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  updateFolderCover

);



router.delete(

  "/:folderId",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  deleteFolder

);



module.exports = router;

