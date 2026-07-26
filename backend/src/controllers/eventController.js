const Event = require("../models/Event");
const Folder = require("../models/Folder");
const Photo = require("../models/Photo");
const generateQRCode = require("../services/qrService");
const { getGuestBaseUrl } = require("../utils/tenant");
const {
  isPlatformAdmin,
  isManager,
  isStudioOwner,
  getUserId,
  canCreateEvents,
} = require("../utils/permissions");
const {
  verifyEventAccess,
  getEventListFilter,
  canDeleteEvent,
  canManageEvent,
  validateStaffAssignment,
} = require("../utils/access");

const buildShareLink = (eventId) => `${getGuestBaseUrl()}/event/${eventId}`;

const createEvent = async (req, res) => {
  try {
    if (!canCreateEvents(req.user)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to create events",
      });
    }

    const {
      eventName,
      eventDate,
      eventLocation,
      eventHallName,
      eventDescription,
      brideName,
      groomName,
      clientPhone,
      clientEmail,
    } = req.body;

    if (!clientPhone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Client phone number is required",
      });
    }

    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "No studio assigned to your account. Please sign out and sign in again.",
      });
    }

    const userId = getUserId(req.user);

    const assignedManagerIds = isManager(req.user) ? [userId] : [];
    const assignedStaffIds = Array.isArray(req.body.assignedStaffIds)
      ? req.body.assignedStaffIds
      : [];

    if (assignedStaffIds.length > 0) {
      const draftEvent = { studioId, assignedStaffIds };
      const validation = await validateStaffAssignment(req.user, assignedStaffIds, draftEvent);
      if (!validation.valid) {
        return res.status(400).json({ success: false, message: validation.message });
      }
    }

    const event = await Event.create({
      studioId,
      createdBy: userId,
      eventName: eventName?.trim(),
      eventDate: eventDate?.trim() || "",
      eventLocation: eventLocation?.trim() || "",
      eventHallName: eventHallName?.trim() || "",
      eventDescription: eventDescription?.trim() || "",
      brideName: brideName?.trim() || "",
      groomName: groomName?.trim() || "",
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail?.trim() || "",
      assignedManagerIds,
      assignedStaffIds,
    });

    const shareLink = buildShareLink(event._id);

    try {
      const qrCodeUrl = await generateQRCode(shareLink);
      event.shareLink = shareLink;
      event.qrCodeUrl = qrCodeUrl;
      await event.save();
    } catch (qrError) {
      console.error("QR generation failed:", qrError.message);
      event.shareLink = shareLink;
      await event.save();
    }

    res.status(201).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getEvents = async (req, res) => {
  try {
    let filter;
    if (req.user && req.user.role === "client") {
      const User = require("../models/User");
      const dbUser = await User.findById(req.user.userId || req.user.id);
      if (dbUser) {
        filter = {
          $or: [
            { clientEmail: dbUser.email },
            { clientPhone: dbUser.phone },
          ],
        };
      } else {
        filter = { _id: null };
      }
    } else {
      filter = getEventListFilter(req.user, req.query.studioId);
    }

    const events = await Event.find(filter)
      .populate("studioId", "studioName email")
      .populate("assignedManagerIds", "name email role")
      .populate("assignedStaffIds", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("assignedManagerIds", "name email role")
      .populate("assignedStaffIds", "name email role")
      .populate("studioId", "studioName logo");

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (req.user) {
      const allowed = await verifyEventAccess(req.params.id, req.user);
      if (!allowed) {
        return res.status(403).json({ success: false, message: "Access forbidden" });
      }
    }

    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await verifyEventAccess(req.params.id, req.user);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (!canManageEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to edit this event",
      });
    }

    const fields = [
      "eventName",
      "eventDate",
      "eventLocation",
      "eventHallName",
      "eventDescription",
      "brideName",
      "groomName",
      "clientPhone",
      "clientEmail",
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = typeof req.body[field] === "string"
          ? req.body[field].trim()
          : req.body[field];
      }
    });

    await event.save();

    res.status(200).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const assignEventTeam = async (req, res) => {
  try {
    const event = await verifyEventAccess(req.params.id, req.user);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (!canManageEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to assign team to this event",
      });
    }

    const { assignedStaffIds, assignedManagerIds } = req.body;

    if (assignedStaffIds !== undefined) {
      const validation = await validateStaffAssignment(req.user, assignedStaffIds, event);
      if (!validation.valid) {
        return res.status(400).json({ success: false, message: validation.message });
      }
      event.assignedStaffIds = assignedStaffIds;
    }

    if (assignedManagerIds !== undefined && isStudioOwner(req.user)) {
      event.assignedManagerIds = assignedManagerIds;
    } else if (isManager(req.user)) {
      const userId = getUserId(req.user);
      if (!event.assignedManagerIds.map(String).includes(userId)) {
        event.assignedManagerIds.push(userId);
      }
    }

    await event.save();
    await event.populate("assignedManagerIds", "name email role");
    await event.populate("assignedStaffIds", "name email role");

    res.status(200).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await verifyEventAccess(req.params.id, req.user);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (!canDeleteEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this event",
      });
    }

    const eventId = event._id;
    await Photo.deleteMany({ eventId, studioId: event.studioId });
    await Folder.deleteMany({ eventId, studioId: event.studioId });
    await Event.findByIdAndDelete(eventId);

    res.json({
      success: true,
      message: "Event and associated folders and photos deleted",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  assignEventTeam,
  deleteEvent,
  verifyEventAccess,
};
