const { isPlatformAdmin, expandRoles } = require("../utils/permissions");

const denyPlatformAdminStudioOps = (req, res, next) => {
  if (req.user && isPlatformAdmin(req.user)) {
    return res.status(403).json({
      success: false,
      message: "Platform admin cannot perform studio event operations",
    });
  }
  next();
};

const authorizeRoles =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Access denied" });
    }

    const expanded = expandRoles(roles);
    if (!expanded.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    next();
  };

const requireStudio = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Access denied" });
  }

  if (isPlatformAdmin(req.user)) {
    return next();
  }

  if (!req.user.studioId) {
    return res.status(403).json({
      success: false,
      message: "No studio assigned to this account",
    });
  }

  next();
};

const authorizeStudioTeam = authorizeRoles(
  "studio_owner",
  "manager",
  "staff"
);

const authorizeEventCreators = authorizeRoles("studio_owner", "manager");

const authorizeStudioOwner = authorizeRoles("studio_owner");

const authorizeTeamManagers = authorizeRoles("studio_owner", "manager");

module.exports = {
  denyPlatformAdminStudioOps,
  authorizeRoles,
  requireStudio,
  authorizeStudioTeam,
  authorizeEventCreators,
  authorizeStudioOwner,
  authorizeTeamManagers,
};
