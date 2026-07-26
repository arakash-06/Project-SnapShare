const Contract = require("../models/Contract");
const Lead = require("../models/Lead");

// Create Contract for Lead
const createContract = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    const { leadId, title, content } = req.body;

    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (!leadId || !content) {
      return res.status(400).json({ success: false, message: "Lead ID and contract content are required" });
    }

    const lead = await Lead.findOne({ _id: leadId, studioId });
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    const contract = await Contract.create({
      leadId,
      studioId,
      title: title || "Photography Services Agreement",
      content,
      status: "sent",
      auditLog: [
        {
          action: "created",
          ipAddress: req.ip || "127.0.0.1",
          details: `Contract created by owner/manager.`,
        },
      ],
    });

    res.status(201).json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all Contracts for the studio
const getContracts = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const contracts = await Contract.find({ studioId }).populate("leadId", "name email phone").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: contracts.length, contracts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Contract content / status
const updateContract = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const contract = await Contract.findOne({ _id: req.params.id, studioId });
    if (!contract) {
      return res.status(404).json({ success: false, message: "Contract not found" });
    }

    const { title, content, status } = req.body;

    if (title !== undefined) contract.title = title;
    if (content !== undefined) contract.content = content;
    if (status !== undefined) contract.status = status;

    contract.auditLog.push({
      action: "updated",
      ipAddress: req.ip || "127.0.0.1",
      details: "Contract document modified by owner/manager.",
    });

    await contract.save();
    res.status(200).json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Owner sign Contract
const ownerSignContract = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    const { name } = req.body;

    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Owner signature name is required" });
    }

    const contract = await Contract.findOne({ _id: req.params.id, studioId });
    if (!contract) {
      return res.status(404).json({ success: false, message: "Contract not found" });
    }

    contract.ownerSignature = {
      name: name.trim(),
      signedAt: new Date(),
      ipAddress: req.ip || "127.0.0.1",
    };

    contract.auditLog.push({
      action: "signed_by_owner",
      ipAddress: req.ip || "127.0.0.1",
      details: `Signed digitally by studio owner/representative: ${name.trim()}`,
    });

    await contract.save();
    res.status(200).json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Contract
const deleteContract = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const result = await Contract.deleteOne({ _id: req.params.id, studioId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Contract not found" });
    }

    res.status(200).json({ success: true, message: "Contract deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createContract,
  getContracts,
  updateContract,
  ownerSignContract,
  deleteContract,
};
