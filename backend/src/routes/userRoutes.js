const express = require("express");

const router = express.Router();



const authenticateUser = require("../middleware/authMiddleware");

const {

  authorizeRoles,

  requireStudio,

  authorizeTeamManagers,

} = require("../middleware/permissionMiddleware");



const {

  createTeamMember,

  getTeamMembers,

  updateTeamMember,

  deleteTeamMember,

  resetTeamMemberPassword,

  getDashboardStats,

} = require("../controllers/userController");



router.get("/dashboard/stats", authenticateUser, getDashboardStats);



router.post(

  "/",

  authenticateUser,

  requireStudio,

  authorizeTeamManagers,

  createTeamMember

);



router.get(

  "/",

  authenticateUser,

  authorizeRoles("platform_admin", "studio_owner", "manager", "staff", "photographer", "lead_editor"),

  getTeamMembers

);



router.patch(

  "/:id",

  authenticateUser,

  authorizeRoles("platform_admin", "studio_owner", "manager"),

  updateTeamMember

);



router.delete(

  "/:id",

  authenticateUser,

  authorizeRoles("studio_owner", "manager"),

  deleteTeamMember

);



router.patch(

  "/:id/reset-password",

  authenticateUser,

  authorizeRoles("platform_admin"),

  resetTeamMemberPassword

);



module.exports = router;

