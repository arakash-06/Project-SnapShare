const Event = require("../models/Event");
const User = require("../models/User");
const {
  isPlatformAdmin,
  isManager,
  normalizeRole,
  getUserId,
  STAFF_ROLES,
} = require("./permissions");

const getStudioFilter = (user) => {
  if (!user) return { studioId: null };
  if (isPlatformAdmin(user)) return {};
  if (user.studioId) return { studioId: user.studioId };
  return { studioId: null };
};

const isAssignedToEvent = (event, userId) => {
  const id = String(userId);
  const managerIds = (event.assignedManagerIds || []).map(String);
  const staffIds = (event.assignedStaffIds || []).map(String);
  return managerIds.includes(id) || staffIds.includes(id) || String(event.createdBy) === id;
};

const canAccessEvent = (user, event) => {
  if (!event) return false;
  if (!user) return true;

  if (isPlatformAdmin(user)) return true;

  if (!user.studioId || !event.studioId) return false;
  if (String(event.studioId) !== String(user.studioId)) return false;

  const role = normalizeRole(user.role);
  const userId = getUserId(user);

  if (role === "studio_owner") return true;

  if (role === "manager") {
    return isAssignedToEvent(event, userId);
  }

  if (role === "staff") {
    return (event.assignedStaffIds || []).map(String).includes(userId);
  }

  return false;
};

const canMutateStudioResource = (user) => user && !isPlatformAdmin(user);

const canManageEvent = (user, event) => {
  if (!canMutateStudioResource(user) || !canAccessEvent(user, event)) return false;
  const role = normalizeRole(user.role);
  return role === "studio_owner" || role === "manager";
};

const canDeleteEvent = (user, event) => canManageEvent(user, event);

const canCreateFolder = (user, event) => canManageEvent(user, event);

const canDeleteFolder = (user, event) => canManageEvent(user, event);

const canDeletePhoto = (user, event) => canManageEvent(user, event);

const canUploadToEvent = (user, event) => {
  if (!canMutateStudioResource(user) || !canAccessEvent(user, event)) return false;
  const role = normalizeRole(user.role);
  return ["studio_owner", "manager", "staff"].includes(role);
};

const getEventListFilter = (user, queryStudioId = null) => {
  if (isPlatformAdmin(user)) {
    const filter = { studioId: { $ne: null } };
    if (queryStudioId) filter.studioId = queryStudioId;
    return filter;
  }

  if (!user?.studioId) return { studioId: null };

  const base = { studioId: user.studioId };
  const role = normalizeRole(user.role);
  const userId = getUserId(user);

  if (role === "studio_owner") return base;

  if (role === "manager") {
    return {
      ...base,
      $or: [
        { assignedManagerIds: userId },
        { createdBy: userId },
      ],
    };
  }

  if (role === "staff") {
    return {
      ...base,
      assignedStaffIds: userId,
    };
  }

  return { studioId: null };
};

const verifyEventAccess = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) return null;
  if (!user) return event;
  return canAccessEvent(user, event) ? event : null;
};

const canManageTeamMember = (actor, target) => {
  if (!actor || !target) return false;

  if (isPlatformAdmin(actor)) {
    return normalizeRole(target.role) === "studio_owner";
  }

  if (String(target.studioId) !== String(actor.studioId)) return false;

  const actorRole = normalizeRole(actor.role);
  const targetRole = normalizeRole(target.role);

  if (actorRole === "studio_owner") {
    return ["manager", "staff"].includes(targetRole);
  }

  if (actorRole === "manager") {
    return targetRole === "staff" && String(target.managerId) === getUserId(actor);
  }

  return false;
};

const getTeamFilter = (user, queryStudioId = null) => {
  const teamRoles = ["studio_owner", "manager", "staff", "photographer", "lead_editor"];

  if (isPlatformAdmin(user)) {
    if (!queryStudioId) return null;
    return { studioId: queryStudioId, role: { $in: teamRoles } };
  }

  if (!user.studioId) return { studioId: null };

  const filter = { studioId: user.studioId, role: { $in: teamRoles } };

  if (isManager(user)) {
    filter.role = { $in: STAFF_ROLES };
    filter.managerId = getUserId(user);
  }

  return filter;
};

const validateStaffAssignment = async (actor, staffIds, event) => {
  if (!Array.isArray(staffIds)) return { valid: false, message: "staffIds must be an array" };

  const staff = await User.find({
    _id: { $in: staffIds },
    studioId: event.studioId,
    role: { $in: STAFF_ROLES },
  });

  if (staff.length !== staffIds.length) {
    return { valid: false, message: "One or more staff members are invalid" };
  }

  if (isManager(actor)) {
    const actorId = getUserId(actor);
    const invalid = staff.some((s) => String(s.managerId) !== actorId);
    if (invalid) {
      return { valid: false, message: "You can only assign your own staff to events" };
    }
  }

  return { valid: true, staff };
};

module.exports = {
  getStudioFilter,
  canAccessEvent,
  canMutateStudioResource,
  canManageEvent,
  canDeleteEvent,
  canCreateFolder,
  canDeleteFolder,
  canDeletePhoto,
  canUploadToEvent,
  getEventListFilter,
  verifyEventAccess,
  canManageTeamMember,
  getTeamFilter,
  validateStaffAssignment,
  isAssignedToEvent,
};
