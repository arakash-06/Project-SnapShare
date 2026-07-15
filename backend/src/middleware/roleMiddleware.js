const { isPlatformAdmin } = require("../utils/tenant");
const { authorizeRoles } = require("./permissionMiddleware");

const requireStudio = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Access denied",
    });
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

module.exports = authorizeRoles;
module.exports.requireStudio = requireStudio;
