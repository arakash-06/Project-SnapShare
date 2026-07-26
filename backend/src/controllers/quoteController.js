const Quote = require("../models/Quote");
const Lead = require("../models/Lead");

// Create a Quote for a Lead
const createQuote = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    const { leadId, packageName, packagePrice, packageDescription, addons, notes } = req.body;

    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (!leadId) {
      return res.status(400).json({ success: false, message: "Lead ID is required" });
    }

    // Check if lead belongs to the studio
    const lead = await Lead.findOne({ _id: leadId, studioId });
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    let calculatedTotal = Number(packagePrice) || 0;
    const mappedAddons = (addons || []).map(addon => {
      const price = Number(addon.price) || 0;
      const quantity = Number(addon.quantity) || 1;
      const selected = addon.selected || false;
      if (selected) {
        calculatedTotal += price * quantity;
      }
      return { name: addon.name, price, quantity, selected };
    });

    const quote = await Quote.create({
      leadId,
      studioId,
      packageName: packageName || "Custom Package",
      packagePrice: Number(packagePrice) || 0,
      packageDescription: packageDescription || "",
      addons: mappedAddons,
      totalPrice: calculatedTotal,
      notes: notes || "",
      status: "sent", // Send immediately on creation
    });

    // Update lead status to Proposal Sent
    lead.status = "Proposal Sent";
    await lead.save();

    res.status(201).json({ success: true, quote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all Quotes for the studio
const getQuotes = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const quotes = await Quote.find({ studioId }).populate("leadId", "name email phone").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: quotes.length, quotes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update a Quote
const updateQuote = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const quote = await Quote.findOne({ _id: req.params.id, studioId });
    if (!quote) {
      return res.status(404).json({ success: false, message: "Quote not found" });
    }

    const { packageName, packagePrice, packageDescription, addons, notes, status } = req.body;

    if (packageName !== undefined) quote.packageName = packageName;
    if (packagePrice !== undefined) quote.packagePrice = Number(packagePrice);
    if (packageDescription !== undefined) quote.packageDescription = packageDescription;
    if (notes !== undefined) quote.notes = notes;
    if (status !== undefined) quote.status = status;

    if (addons !== undefined) {
      quote.addons = (addons || []).map(addon => ({
        name: addon.name,
        price: Number(addon.price) || 0,
        quantity: Number(addon.quantity) || 1,
        selected: addon.selected || false,
      }));
    }

    // Recalculate total price
    let calculatedTotal = quote.packagePrice;
    quote.addons.forEach(addon => {
      if (addon.selected) {
        calculatedTotal += addon.price * addon.quantity;
      }
    });
    quote.totalPrice = calculatedTotal;

    await quote.save();
    res.status(200).json({ success: true, quote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a Quote
const deleteQuote = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const result = await Quote.deleteOne({ _id: req.params.id, studioId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Quote not found" });
    }

    res.status(200).json({ success: true, message: "Quote deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createQuote,
  getQuotes,
  updateQuote,
  deleteQuote,
};
