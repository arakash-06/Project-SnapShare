const Invoice = require("../models/Invoice");
const Lead = require("../models/Lead");

// Create Invoice for Lead
const createInvoice = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    const { leadId, items, dueDate } = req.body;

    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (!leadId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Lead ID and list of billing items are required" });
    }

    const lead = await Lead.findOne({ _id: leadId, studioId });
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    let calculatedTotal = 0;
    const mappedItems = items.map(item => {
      const amount = Number(item.amount) || 0;
      calculatedTotal += amount;
      return { description: item.description, amount };
    });

    const invoice = await Invoice.create({
      leadId,
      studioId,
      items: mappedItems,
      totalAmount: calculatedTotal,
      paidAmount: 0,
      status: "unpaid",
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default 7 days
    });

    res.status(201).json({ success: true, invoice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all Invoices for the studio
const getInvoices = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const invoices = await Invoice.find({ studioId }).populate("leadId", "name email phone").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: invoices.length, invoices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Record payment against an Invoice
const recordPayment = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    const { amount, paymentMethod, referenceId } = req.body;

    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (!amount || Number(amount) <= 0 || !paymentMethod) {
      return res.status(400).json({ success: false, message: "Amount and payment method are required" });
    }

    const invoice = await Invoice.findOne({ _id: req.params.id, studioId });
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    const pAmount = Number(amount);
    invoice.paidAmount += pAmount;

    invoice.payments.push({
      amount: pAmount,
      date: new Date(),
      paymentMethod,
      referenceId: referenceId || "",
    });

    if (invoice.paidAmount >= invoice.totalAmount) {
      invoice.status = "paid";
    } else if (invoice.paidAmount > 0) {
      invoice.status = "partially_paid";
    }

    await invoice.save();
    res.status(200).json({ success: true, invoice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Invoice
const deleteInvoice = async (req, res) => {
  try {
    const studioId = req.user.studioId;
    if (!studioId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const result = await Invoice.deleteOne({ _id: req.params.id, studioId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    res.status(200).json({ success: true, message: "Invoice deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  recordPayment,
  deleteInvoice,
};
