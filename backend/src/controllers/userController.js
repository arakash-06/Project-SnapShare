const User = require("../models/User");
const bcrypt = require("bcryptjs");
const {
  isPlatformAdmin,
  isStudioOwner,
  isManager,
  getAllowedCreateRoles,
  getUserId,
  normalizeRole,
} = require("../utils/permissions");
const { canManageTeamMember, getTeamFilter } = require("../utils/access");

const createTeamMember = async (req, res) => {
  try {
    const { name, email, password, phone, role, managerId } = req.body;
    const creatorRole = req.user.role;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and role are required",
      });
    }

    const allowed = getAllowedCreateRoles(creatorRole);
    if (!allowed.includes(role)) {
      return res.status(403).json({
        success: false,
        message: `You cannot create users with role: ${role}`,
      });
    }

    const studioId = req.user.studioId;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    let assignedManagerId = null;
    if (normalizeRole(role) === "staff") {
      if (isManager(req.user)) {
        assignedManagerId = getUserId(req.user);
      } else if (managerId) {
        const manager = await User.findOne({
          _id: managerId,
          studioId,
          role: { $in: ["manager", "lead_editor"] },
        });
        if (!manager) {
          return res.status(400).json({
            success: false,
            message: "Invalid manager selected",
          });
        }
        assignedManagerId = manager._id;
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone?.trim() || "",
      role,
      studioId,
      managerId: assignedManagerId,
    });

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        studioId: user.studioId,
        managerId: user.managerId,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTeamMembers = async (req, res) => {
  try {
    const filter = getTeamFilter(req.user, req.query.studioId);

    if (!filter) {
      return res.status(400).json({
        success: false,
        message: "studioId query param required for platform admin",
      });
    }

    const users = await User.find(filter)
      .select("-password -refreshToken")
      .populate("managerId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTeamMember = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!canManageTeamMember(req.user, user)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    const { isActive, managerId, role, name, phone } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (isActive !== undefined) user.isActive = isActive;

    if (managerId !== undefined && isStudioOwner(req.user)) {
      user.managerId = managerId || null;
    }

    if (role && isStudioOwner(req.user)) {
      if (["manager", "staff"].includes(role)) {
        user.role = role;
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studioId: user.studioId,
        managerId: user.managerId,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTeamMember = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!canManageTeamMember(req.user, user)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    if (normalizeRole(user.role) === "studio_owner") {
      return res.status(403).json({
        success: false,
        message: "Studio owner accounts cannot be deleted this way",
      });
    }

    await user.deleteOne();

    res.status(200).json({ success: true, message: "Team member deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const resetTeamMemberPassword = async (req, res) => {
  try {
    if (!isPlatformAdmin(req.user)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const Event = require("../models/Event");
    const Photo = require("../models/Photo");
    const Studio = require("../models/Studio");

    if (isPlatformAdmin(req.user)) {
      const studioScoped = { studioId: { $ne: null } };
      const [
        studios,
        studioOwners,
        managers,
        staff,
        events,
        photos,
        clients,
      ] = await Promise.all([
        Studio.countDocuments(),
        User.countDocuments({ role: "studio_owner" }),
        User.countDocuments({ role: { $in: ["manager", "lead_editor"] }, studioId: { $ne: null } }),
        User.countDocuments({ role: { $in: ["staff", "photographer"] }, studioId: { $ne: null } }),
        Event.countDocuments(studioScoped),
        Photo.countDocuments(studioScoped),
        User.countDocuments({ role: "client", studioId: { $ne: null } }),
      ]);

      return res.status(200).json({
        success: true,
        stats: {
          studios,
          studioOwners,
          managers,
          staff,
          events,
          photos,
          clients,
          storageUsed: photos,
        },
      });
    }

    const studioFilter = { studioId: req.user.studioId };
    const userId = getUserId(req.user);
    const role = normalizeRole(req.user.role);

    let eventFilter = { ...studioFilter };
    if (role === "manager") {
      eventFilter = {
        ...studioFilter,
        $or: [{ assignedManagerIds: userId }, { createdBy: userId }],
      };
    } else if (role === "staff") {
      eventFilter = { ...studioFilter, assignedStaffIds: userId };
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [events, photos, managers, staff, todayUploads, assignedStaff] = await Promise.all([
      Event.countDocuments(eventFilter),
      Photo.countDocuments(studioFilter),
      User.countDocuments({ ...studioFilter, role: { $in: ["manager", "lead_editor"] } }),
      role === "manager"
        ? User.countDocuments({ ...studioFilter, role: { $in: ["staff", "photographer"] }, managerId: userId })
        : User.countDocuments({ ...studioFilter, role: { $in: ["staff", "photographer"] } }),
      Photo.countDocuments({ ...studioFilter, createdAt: { $gte: todayStart } }),
      role === "manager"
        ? User.countDocuments({ ...studioFilter, role: { $in: ["staff", "photographer"] }, managerId: userId })
        : Promise.resolve(0),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        events,
        photos,
        managers,
        staff,
        storageUsed: photos,
        todayUploads,
        assignedStaff: role === "manager" ? assignedStaff : undefined,
        pendingUploads: 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTeamMember,
  getTeamMembers,
  updateTeamMember,
  deleteTeamMember,
  resetTeamMemberPassword,
  getDashboardStats,
};
