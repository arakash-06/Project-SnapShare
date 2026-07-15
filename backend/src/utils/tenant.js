const {
  PLATFORM_ROLES,
  STUDIO_OWNER_ROLES,
  MANAGER_ROLES,
  UPLOAD_ROLES,
  normalizeRole,
  isPlatformAdmin,
  canUploadPhotos,
} = require("./permissions");

const { getStudioFilter } = require("./access");

const STUDIO_ADMIN_ROLES = [...STUDIO_OWNER_ROLES, ...MANAGER_ROLES];

const canManageStudio = (user) =>
  user && ["studio_owner", "manager", ...PLATFORM_ROLES].includes(normalizeRole(user.role));

const getGuestBaseUrl = () =>
  process.env.FRONTEND_URL || "http://localhost:5173";

module.exports = {
  PLATFORM_ROLES,
  STUDIO_ADMIN_ROLES,
  UPLOAD_ROLES,
  normalizeRole,
  isPlatformAdmin,
  canManageStudio,
  canUploadPhotos,
  getStudioFilter,
  getGuestBaseUrl,
};