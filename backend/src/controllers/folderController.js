const Folder = require("../models/Folder");
const Photo = require("../models/Photo");
const { verifyEventAccess, canCreateFolder, canDeleteFolder } = require("../utils/access");
const { isPlatformAdmin } = require("../utils/permissions");

const createFolder = async (req, res) => {
  try {
    if (isPlatformAdmin(req.user)) {
      return res.status(403).json({
        success: false,
        message: "Platform admin cannot manage event folders",
      });
    }

    const { eventId, folderName } = req.body;

    if (!eventId || !folderName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Event ID and folder name are required",
      });
    }

    const event = await verifyEventAccess(eventId, req.user);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (!canCreateFolder(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to create folders for this event",
      });
    }

    const trimmedName = folderName.trim();

    const existing = await Folder.findOne({
      eventId,
      studioId: event.studioId,
      folderName: { $regex: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A folder with this name already exists in this event",
      });
    }

    const folder = await Folder.create({
      studioId: event.studioId,
      eventId,
      folderName: trimmedName,
      createdBy: req.user.userId || req.user.id,
    });

    res.status(201).json({ success: true, folder });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A folder with this name already exists in this event",
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFoldersByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (req.user) {
      const event = await verifyEventAccess(eventId, req.user);
      if (!event && !isPlatformAdmin(req.user)) {
        return res.status(404).json({ success: false, message: "Event not found" });
      }
    }

    const eventDoc = await require("../models/Event").findById(eventId);
    if (!eventDoc) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const folders = await Folder.find({
      eventId,
      studioId: eventDoc.studioId,
    }).sort({ createdAt: -1 });

    const foldersWithCounts = await Promise.all(
      folders.map(async (folder) => {
        const photoCount = await Photo.countDocuments({
          folderId: folder._id,
          studioId: eventDoc.studioId,
        });
        return { ...folder.toObject(), photoCount };
      })
    );

    res.status(200).json({
      success: true,
      count: foldersWithCounts.length,
      folders: foldersWithCounts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFolderById = async (req, res) => {
  try {
    const folder = await Folder.findById(req.params.folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: "Folder not found" });
    }

    const photoCount = await Photo.countDocuments({
      folderId: folder._id,
      studioId: folder.studioId,
    });

    res.status(200).json({
      success: true,
      folder: { ...folder.toObject(), photoCount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateFolderCover = async (req, res) => {
  try {
    if (isPlatformAdmin(req.user)) {
      return res.status(403).json({
        success: false,
        message: "Platform admin cannot manage event folders",
      });
    }

    const { folderId } = req.params;
    const { coverImageUrl } = req.body;

    if (!coverImageUrl) {
      return res.status(400).json({
        success: false,
        message: "coverImageUrl is required",
      });
    }

    const folder = await Folder.findById(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: "Folder not found" });
    }

    const event = await verifyEventAccess(folder.eventId, req.user);
    if (!event) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    if (!canCreateFolder(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this folder",
      });
    }

    const photo = await Photo.findOne({
      folderId,
      studioId: folder.studioId,
      photoUrl: coverImageUrl,
    });

    if (!photo) {
      return res.status(400).json({
        success: false,
        message: "Cover must be a photo from this folder",
      });
    }

    folder.coverImageUrl = coverImageUrl;
    await folder.save();

    res.status(200).json({ success: true, folder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFolder = async (req, res) => {
  try {
    if (isPlatformAdmin(req.user)) {
      return res.status(403).json({
        success: false,
        message: "Platform admin cannot manage event folders",
      });
    }

    const { folderId } = req.params;

    const folder = await Folder.findById(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: "Folder not found" });
    }

    const event = await verifyEventAccess(folder.eventId, req.user);
    if (!event) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    if (!canDeleteFolder(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this folder",
      });
    }

    await Photo.deleteMany({ folderId, studioId: event.studioId });
    await Folder.findByIdAndDelete(folderId);

    res.json({ success: true, message: "Folder and associated photos deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFolder,
  getFoldersByEvent,
  getFolderById,
  updateFolderCover,
  deleteFolder,
};
