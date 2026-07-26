const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  createQuote,
  getQuotes,
  updateQuote,
  deleteQuote,
} = require("../controllers/quoteController");

router.use(authenticateUser);
router.use(authorizeRoles("studio_owner", "manager"));

router.post("/", createQuote);
router.get("/", getQuotes);
router.patch("/:id", updateQuote);
router.delete("/:id", deleteQuote);

module.exports = router;
