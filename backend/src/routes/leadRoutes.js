const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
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
} = require("../controllers/leadController");

// Public Widget lead capture
router.post("/public/:studioId", createPublicLead);

// Public Portal routes for passwordless client view
router.get("/public/portal/:leadId", getPublicPortalData);
router.post("/public/portal/:leadId/quote", respondToPublicQuote);
router.post("/public/portal/:leadId/contract/sign", signPublicContract);

// Authenticated CRM features
router.use(authenticateUser);

router.get("/client", getClientLeads);
router.post("/client", createClientLead);

router.use(authorizeRoles("studio_owner", "manager"));

router.get("/", getLeads);
router.post("/", createLead);
router.get("/stats", getLeadStats);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

module.exports = router;
