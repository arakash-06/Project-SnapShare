const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  createInvoice,
  getInvoices,
  recordPayment,
  deleteInvoice,
} = require("../controllers/invoiceController");

router.use(authenticateUser);
router.use(authorizeRoles("studio_owner", "manager"));

router.post("/", createInvoice);
router.get("/", getInvoices);
router.post("/:id/payment", recordPayment);
router.delete("/:id", deleteInvoice);

module.exports = router;
