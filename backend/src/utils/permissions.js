const PLATFORM_ROLES = ["platform_admin", "super_admin"];
const STUDIO_OWNER_ROLES = ["studio_owner"];
const MANAGER_ROLES = ["manager", "lead_editor"];
const STAFF_ROLES = ["staff", "photographer"];
const UPLOAD_ROLES = [...STUDIO_OWNER_ROLES, ...MANAGER_ROLES, ...STAFF_ROLES];
const STUDIO_TEAM_ROLES = [...STUDIO_OWNER_ROLES, ...MANAGER_ROLES, ...STAFF_ROLES];
const TEAM_MANAGER_ROLES = [...STUDIO_OWNER_ROLES, ...MANAGER_ROLES];

const ROLE_ALIASES = {
  super_admin: "platform_admin",
  photographer: "staff",
  lead_editor: "manager",
};

const normalizeRole = (role) => ROLE_ALIASES[role] || role;

const getUserId = (user) => {
  if (!user) return null;
  return String(user.userId || user.id);
};

const isPlatformAdmin = (user) =>
  user && PLATFORM_ROLES.includes(user.role);

const isStudioOwner = (user) =>
  user && normalizeRole(user.role) === "studio_owner";

const isManager = (user) =>
  user && MANAGER_ROLES.includes(user.role);

const isStaff = (user) =>
  user && STAFF_ROLES.includes(user.role);

const isStudioTeam = (user) =>
  user && STUDIO_TEAM_ROLES.includes(user.role);

const canManageTeam = (user) =>
  user && (isPlatformAdmin(user) || TEAM_MANAGER_ROLES.includes(user.role));

const canCreateEvents = (user) =>
  user && !isPlatformAdmin(user) && ["studio_owner", "manager"].includes(normalizeRole(user.role));

const canUploadPhotos = (user) =>
  user && !isPlatformAdmin(user) && UPLOAD_ROLES.includes(user.role);

const expandRoles = (roles) =>
  roles.flatMap((role) => {
    if (role === "platform_admin") return ["platform_admin", "super_admin"];
    if (role === "manager") return ["manager", "lead_editor"];
    if (role === "staff") return ["staff", "photographer"];
    return [role];
  });

const ALLOWED_CREATE_ROLES = {
  platform_admin: ["studio_owner"],
  super_admin: ["studio_owner"],
  studio_owner: ["manager", "staff"],
  manager: ["staff"],
};

const getAllowedCreateRoles = (role) => ALLOWED_CREATE_ROLES[role] || [];

module.exports = {
  PLATFORM_ROLES,
  STUDIO_OWNER_ROLES,
  MANAGER_ROLES,
  STAFF_ROLES,
  UPLOAD_ROLES,
  STUDIO_TEAM_ROLES,
  TEAM_MANAGER_ROLES,
  normalizeRole,
  getUserId,
  isPlatformAdmin,
  isStudioOwner,
  isManager,
  isStaff,
  isStudioTeam,
  canManageTeam,
  canCreateEvents,
  canUploadPhotos,
  expandRoles,
  getAllowedCreateRoles,
};
