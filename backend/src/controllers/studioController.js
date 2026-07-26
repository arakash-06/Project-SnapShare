const Studio = require("../models/Studio");
const User = require("../models/User");
const Event = require("../models/Event");
const Photo = require("../models/Photo");
const bcrypt = require("bcryptjs");
const { isPlatformAdmin } = require("../utils/tenant");

const createStudio = async (req, res) => {
  try {
    const { studioName, phone, email, address, logo, subscriptionPlan, ownerName, ownerEmail, ownerPassword, ownerPhone } = req.body;

    if (!studioName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Studio name is required",
      });
    }

    if (!ownerName || !ownerEmail || !ownerPassword) {
      return res.status(400).json({
        success: false,
        message: "Studio owner name, email, and password are required",
      });
    }

    const existingOwner = await User.findOne({ email: ownerEmail.toLowerCase() });
    if (existingOwner) {
      return res.status(409).json({
        success: false,
        message: "Owner email already registered",
      });
    }

    const studio = await Studio.create({
      studioName: studioName.trim(),
      phone: phone?.trim() || "",
      email: email?.trim().toLowerCase() || "",
      address: address?.trim() || "",
      logo: logo || "",
      subscriptionPlan: subscriptionPlan || "free",
    });

    const hashedPassword = await bcrypt.hash(ownerPassword, 10);
    const owner = await User.create({
      name: ownerName.trim(),
      email: ownerEmail.toLowerCase().trim(),
      password: hashedPassword,
      phone: ownerPhone?.trim() || "",
      role: "studio_owner",
      studioId: studio._id,
    });

    studio.ownerId = owner._id;
    await studio.save();

    res.status(201).json({
      success: true,
      studio,
      owner: {
        _id: owner._id,
        name: owner.name,
        email: owner.email,
        role: owner.role,
        studioId: owner.studioId,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllStudios = async (req, res) => {
  try {
    const studios = await Studio.find().sort({ createdAt: -1 }).populate("ownerId", "name email phone");

    const studiosWithStats = await Promise.all(
      studios.map(async (studio) => {
        const [eventCount, photoCount, memberCount] = await Promise.all([
          Event.countDocuments({ studioId: studio._id }),
          Photo.countDocuments({ studioId: studio._id }),
          User.countDocuments({ studioId: studio._id, role: { $ne: "client" } }),
        ]);

        return {
          ...studio.toObject(),
          stats: { eventCount, photoCount, memberCount },
        };
      })
    );

    res.status(200).json({
      success: true,
      count: studiosWithStats.length,
      studios: studiosWithStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getStudioById = async (req, res) => {
  try {
    const studio = await Studio.findById(req.params.id).populate("ownerId", "name email phone");

    if (!studio) {
      return res.status(404).json({
        success: false,
        message: "Studio not found",
      });
    }

    if (!isPlatformAdmin(req.user) && String(studio._id) !== String(req.user.studioId)) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    res.status(200).json({
      success: true,
      studio,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateStudio = async (req, res) => {
  try {
    const studio = await Studio.findById(req.params.id);

    if (!studio) {
      return res.status(404).json({
        success: false,
        message: "Studio not found",
      });
    }

    if (!isPlatformAdmin(req.user) && String(studio._id) !== String(req.user.studioId)) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    const { studioName, phone, email, address, logo, subscriptionPlan, isActive } = req.body;

    if (studioName !== undefined) studio.studioName = studioName.trim();
    if (phone !== undefined) studio.phone = phone.trim();
    if (email !== undefined) studio.email = email.trim().toLowerCase();
    if (address !== undefined) studio.address = address.trim();
    if (logo !== undefined) studio.logo = logo;
    if (subscriptionPlan !== undefined) studio.subscriptionPlan = subscriptionPlan;

    if (isActive !== undefined && isPlatformAdmin(req.user)) {
      studio.isActive = isActive;
    }

    await studio.save();

    res.status(200).json({
      success: true,
      studio,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteStudio = async (req, res) => {
  try {
    const studio = await Studio.findById(req.params.id);

    if (!studio) {
      return res.status(404).json({
        success: false,
        message: "Studio not found",
      });
    }

    await User.deleteMany({ studioId: studio._id });
    await studio.deleteOne();

    res.status(200).json({
      success: true,
      message: "Studio deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getPublicStudios = async (req, res) => {
  try {
    const studios = await Studio.find({}).select("studioName logo email");
    res.status(200).json({ success: true, studios });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPublicStudioById = async (req, res) => {
  try {
    const studio = await Studio.findById(req.params.id).select("studioName logo email phone address");
    if (!studio) {
      return res.status(404).json({
        success: false,
        message: "Studio not found",
      });
    }
    res.status(200).json({
      success: true,
      studio,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createStudio,
  getAllStudios,
  getStudioById,
  updateStudio,
  deleteStudio,
  getPublicStudios,
  getPublicStudioById,
};
