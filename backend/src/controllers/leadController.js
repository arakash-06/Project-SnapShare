const Lead = require("../models/Lead");
const Studio = require("../models/Studio");
const Quote = require("../models/Quote");
const Contract = require("../models/Contract");
const Invoice = require("../models/Invoice");
const mongoose = require("mongoose");

// Helper to calculate a completeness score between 0 and 100
const calculateLeadScore = (data) => {
  let score = 0;
  if (data.name && data.name.trim().length > 1) score += 15;
  if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) score += 15;
  if (data.phone && data.phone.trim().replace(/\D/g, "").length >= 10) score += 15;
  if (data.eventDate && data.eventDate.trim().length > 0) score += 15;
  if (data.eventType && data.eventType.trim().length > 0) score += 10;
  if (data.location && data.location.trim().length > 0) score += 10;
  if (data.budget && Number(data.budget) > 0) score += 10;
  if (data.notes && data.notes.trim().length > 10) score += 10;
  return score;
};

// Create lead manually (Authenticated)
const createLead = async (req, res) => {
  try {
    const { name, email, phone, eventDate, eventType, location, budget, notes, status } = req.body;
    const studioId = req.user.studioId;

    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a studio.",
      });
    }

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone number are required",
      });
    }

    const score = calculateLeadScore({ name, email, phone, eventDate, eventType, location, budget, notes });

    const lead = await Lead.create({
      studioId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      eventDate: eventDate?.trim() || "",
      eventType: eventType?.trim() || "",
      location: location?.trim() || "",
      budget: Number(budget) || 0,
      notes: notes?.trim() || "",
      source: "manual",
      status: status || "New Lead",
      score,
    });

    res.status(201).json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create lead from public form/widget (Unauthenticated)
const createPublicLead = async (req, res) => {
  try {
    const { studioId } = req.params;
    const { name, email, phone, eventDate, eventType, location, budget, notes } = req.body;

    const studio = await Studio.findById(studioId);
    if (!studio) {
      return res.status(404).json({
        success: false,
        message: "Invalid Studio ID",
      });
    }

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone number are required",
      });
    }

    const score = calculateLeadScore({ name, email, phone, eventDate, eventType, location, budget, notes });

    const lead = await Lead.create({
      studioId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      eventDate: eventDate?.trim() || "",
      eventType: eventType?.trim() || "",
      location: location?.trim() || "",
      budget: Number(budget) || 0,
      notes: notes?.trim() || "",
      source: "widget",
      status: "New Lead",
      score,
    });

    res.status(201).json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all leads for the current studio (Authenticated)
const getLeads = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    const leads = await Lead.find({ studioId }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: leads.length, leads });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update lead details or drag-and-drop status update (Authenticated)
const updateLead = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    const lead = await Lead.findOne({ _id: req.params.id, studioId });
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    const fields = ["name", "email", "phone", "eventDate", "eventType", "location", "budget", "notes", "status"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        lead[field] = req.body[field];
      }
    });

    // Recalculate score
    lead.score = calculateLeadScore({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      eventDate: lead.eventDate,
      eventType: lead.eventType,
      location: lead.location,
      budget: lead.budget,
      notes: lead.notes,
    });

    await lead.save();
    res.status(200).json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a lead (Authenticated)
const deleteLead = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    const result = await Lead.deleteOne({ _id: req.params.id, studioId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    res.status(200).json({ success: true, message: "Lead deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get stats of leads grouped by pipeline stage
const getLeadStats = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden",
      });
    }

    const stats = await Lead.aggregate([
      { $match: { studioId: new mongoose.Types.ObjectId(studioId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const pipelineStages = ["New Lead", "Contacted", "Proposal Sent", "Negotiation", "Booked", "Completed"];
    const formattedStats = {};
    pipelineStages.forEach(stage => {
      formattedStats[stage] = 0;
    });

    stats.forEach((item) => {
      if (formattedStats[item._id] !== undefined) {
        formattedStats[item._id] = item.count;
      }
    });

    res.status(200).json({ success: true, stats: formattedStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get leads for authenticated client (based on their email/phone)
const getClientLeads = async (req, res) => {
  try {
    const User = require("../models/User");
    const dbUser = await User.findById(req.user.userId);
    if (!dbUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const leads = await Lead.find({
      $or: [
        { email: dbUser.email },
        { phone: dbUser.phone }
      ]
    }).populate("studioId", "studioName email logo").sort({ createdAt: -1 });

    res.status(200).json({ success: true, leads });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create lead by authenticated client (fallback/legacy)
const createClientLead = async (req, res) => {
  try {
    const User = require("../models/User");
    const dbUser = await User.findById(req.user.userId);
    if (!dbUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { eventDate, eventType, location, budget, notes, studioId } = req.body;

    if (!studioId) {
      return res.status(400).json({ success: false, message: "Studio ID is required" });
    }

    const score = calculateLeadScore({
      name: dbUser.name,
      email: dbUser.email,
      phone: dbUser.phone,
      eventDate,
      eventType,
      location,
      budget,
      notes,
    });

    const lead = await Lead.create({
      studioId,
      name: dbUser.name,
      email: dbUser.email,
      phone: dbUser.phone,
      eventDate: eventDate?.trim() || "",
      eventType: eventType?.trim() || "",
      location: location?.trim() || "",
      budget: Number(budget) || 0,
      notes: notes?.trim() || "",
      source: "website",
      status: "New Lead",
      score,
    });

    res.status(201).json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Client Portal data fetching (Unauthenticated)
const getPublicPortalData = async (req, res) => {
  try {
    const { leadId } = req.params;
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead/Booking not found." });
    }

    const studio = await Studio.findById(lead.studioId).select("studioName logo email phone address");
    const quote = await Quote.findOne({ leadId }).sort({ createdAt: -1 });
    const contract = await Contract.findOne({ leadId }).sort({ createdAt: -1 });
    const invoice = await Invoice.findOne({ leadId }).sort({ createdAt: -1 });

    // Lookup matching event to link to private gallery directly from Client Portal
    const Event = require("../models/Event");
    const event = await Event.findOne({
      studioId: lead.studioId,
      $or: [
        { clientEmail: lead.email },
        { clientPhone: lead.phone }
      ]
    }).select("_id eventName");

    res.status(200).json({
      success: true,
      lead,
      studio,
      quote,
      contract,
      invoice,
      event,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Respond to Quote (Unauthenticated)
const respondToPublicQuote = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { action, packageName, packagePrice, packageDescription, selectedAddons } = req.body; // action: "accept" or "decline"

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found." });
    }

    const quote = await Quote.findOne({ leadId }).sort({ createdAt: -1 });
    if (!quote) {
      return res.status(404).json({ success: false, message: "Quote not found." });
    }

    if (action === "accept") {
      quote.status = "accepted";
      if (packageName) quote.packageName = packageName;
      if (packagePrice !== undefined) quote.packagePrice = Number(packagePrice) || 0;
      if (packageDescription) quote.packageDescription = packageDescription;

      if (selectedAddons && Array.isArray(selectedAddons)) {
        let additionalCost = 0;
        quote.addons.forEach(addon => {
          const isSel = selectedAddons.includes(addon.name);
          addon.selected = isSel;
          if (isSel) {
            additionalCost += addon.price * (addon.quantity || 1);
          }
        });
        quote.totalPrice = quote.packagePrice + additionalCost;
      } else {
        quote.totalPrice = quote.packagePrice;
      }
      
      lead.status = "Proposal Sent";
      await lead.save();
    } else {
      quote.status = "declined";
    }

    await quote.save();
    res.status(200).json({ success: true, quote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Sign Contract (Unauthenticated)
const signPublicContract = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { name, ipAddress } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Signature name is required." });
    }

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found." });
    }

    const contract = await Contract.findOne({ leadId }).sort({ createdAt: -1 });
    if (!contract) {
      return res.status(404).json({ success: false, message: "Contract not found." });
    }

    contract.clientSignature = {
      name: name.trim(),
      signedAt: new Date(),
      ipAddress: ipAddress || req.ip || "127.0.0.1",
    };

    contract.status = "signed";
    contract.auditLog.push({
      action: "signed_by_client",
      timestamp: new Date(),
      ipAddress: ipAddress || req.ip || "127.0.0.1",
      details: `Signed digitally by client: ${name.trim()}`,
    });

    await contract.save();

    // Auto-update lead status to Booked
    lead.status = "Booked";
    await lead.save();

    res.status(200).json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createLead,
  createPublicLead,
  getLeads,
  updateLead,
  deleteLead,
  getLeadStats,
  getClientLeads,
  createClientLead,
  getPublicPortalData,
  respondToPublicQuote,
  signPublicContract,
};
