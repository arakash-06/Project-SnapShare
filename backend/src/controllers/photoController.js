const Photo = require("../models/Photo");
const Folder = require("../models/Folder");
const axios = require("axios");
const FormData = require("form-data");
const { uploadToMinio } = require("../services/minioService");
const { verifyEventAccess, canUploadToEvent, canDeletePhoto } = require("../utils/access");
const { isPlatformAdmin } = require("../utils/permissions");

const activeFilter = { deletedAt: null };
const binFilter = { deletedAt: { $ne: null } };

const uploadPhoto = async (req, res) => {
  try {
    if (isPlatformAdmin(req.user)) {
      return res.status(403).json({
        success: false,
        message: "Platform admin cannot upload photos",
      });
    }

    const { eventId, folderId } = req.body;

    if (!eventId || !folderId) {
      return res.status(400).json({
        success: false,
        message: "Event ID and folder ID are required",
      });
    }

    const event = await verifyEventAccess(eventId, req.user);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (!canUploadToEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to upload photos to this event",
      });
    }

    const folder = await Folder.findOne({
      _id: folderId,
      eventId,
      studioId: event.studioId,
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: "Folder not found for this event",
      });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const fileName = Date.now() + "-" + req.file.originalname;
    const storageKey = `${event.studioId}/${eventId}/${fileName}`;

    const photoUrl = await uploadToMinio(
      storageKey,
      req.file.buffer,
      req.file.size,
      req.file.mimetype
    );

    let embeddings = [];

    try {
      const formData = new FormData();
      formData.append("image", req.file.buffer, req.file.originalname);

      const faceResponse = await axios.post(
        "http://127.0.0.1:8000/extract-faces",
        formData,
        { headers: formData.getHeaders() }
      );

      if (faceResponse.data.success) {
        embeddings = faceResponse.data.embeddings || [];
      }
    } catch (faceError) {
      console.log("Face Extraction Error:", faceError.message);
    }

    const photo = await Photo.create({
      studioId: event.studioId,
      eventId,
      folderId,
      uploadedBy: req.user.userId || req.user.id,
      photoUrl,
      fileName,
      embeddings,
    });

    if (!folder.coverImageUrl) {
      folder.coverImageUrl = photoUrl;
      await folder.save();
    }

    res.status(201).json({ success: true, photo });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPhotosByFolder = async (req, res) => {
  try {
    const folder = await Folder.findById(req.params.folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: "Folder not found" });
    }

    const photos = await Photo.find({
      folderId: req.params.folderId,
      studioId: folder.studioId,
      ...activeFilter,
    });

    res.status(200).json({
      success: true,
      count: photos.length,
      photos,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPhotosByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await verifyEventAccess(eventId, req.user);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const photos = await Photo.find({
      eventId,
      studioId: event.studioId,
      ...activeFilter,
    });

    res.status(200).json({
      success: true,
      count: photos.length,
      photos,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBinPhotosByFolder = async (req, res) => {
  try {
    const folder = await Folder.findById(req.params.folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: "Folder not found" });
    }

    const event = await verifyEventAccess(folder.eventId, req.user);
    if (!event) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    const photos = await Photo.find({
      folderId: req.params.folderId,
      studioId: folder.studioId,
      ...binFilter,
    }).sort({ deletedAt: -1 });

    res.status(200).json({ success: true, count: photos.length, photos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const softDeletePhoto = async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);
    if (!photo || photo.deletedAt) {
      return res.status(404).json({ success: false, message: "Photo not found" });
    }

    const event = await verifyEventAccess(photo.eventId, req.user);
    if (!event || !canDeletePhoto(req.user, event)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    photo.deletedAt = new Date();
    photo.deletedBy = req.user.userId || req.user.id;
    await photo.save();

    res.status(200).json({ success: true, message: "Photo moved to bin", photo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const restorePhoto = async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);
    if (!photo || !photo.deletedAt) {
      return res.status(404).json({ success: false, message: "Photo not found in bin" });
    }

    const event = await verifyEventAccess(photo.eventId, req.user);
    if (!event || !canDeletePhoto(req.user, event)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    photo.deletedAt = null;
    photo.deletedBy = null;
    await photo.save();

    res.status(200).json({ success: true, message: "Photo restored", photo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const permanentDeletePhoto = async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);
    if (!photo || !photo.deletedAt) {
      return res.status(404).json({ success: false, message: "Photo not found in bin" });
    }

    const event = await verifyEventAccess(photo.eventId, req.user);
    if (!event || !canDeletePhoto(req.user, event)) {
      return res.status(403).json({ success: false, message: "Access forbidden" });
    }

    await Photo.deleteOne({ _id: photo._id });

    res.status(200).json({ success: true, message: "Photo permanently deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadPhoto,
  getPhotosByEvent,
  getPhotosByFolder,
  getBinPhotosByFolder,
  softDeletePhoto,
  restorePhoto,
  permanentDeletePhoto,
};
