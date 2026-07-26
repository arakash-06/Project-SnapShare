const express = require("express");

const router = express.Router();



const authenticateUser = require("../middleware/authMiddleware");

const { optionalAuth } = require("../middleware/authMiddleware");

const {

  denyPlatformAdminStudioOps,

  authorizeRoles,

  requireStudio,

  authorizeEventCreators,

  authorizeStudioTeam,

} = require("../middleware/permissionMiddleware");



const {

  createEvent,

  getEvents,

  getEventById,

  updateEvent,

  assignEventTeam,

  deleteEvent,

} = require("../controllers/eventController");



router.post(

  "/",

  authenticateUser,

  requireStudio,

  denyPlatformAdminStudioOps,

  authorizeEventCreators,

  createEvent

);



router.get(

  "/",

  authenticateUser,

  authorizeRoles("platform_admin", "studio_owner", "manager", "staff", "client"),

  getEvents

);



router.get("/:id", optionalAuth, getEventById);



router.patch(

  "/:id",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  updateEvent

);



router.patch(

  "/:id/assignments",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  assignEventTeam

);



router.delete(

  "/:id",

  authenticateUser,

  denyPlatformAdminStudioOps,

  authorizeRoles("studio_owner", "manager"),

  deleteEvent

);



module.exports = router;

