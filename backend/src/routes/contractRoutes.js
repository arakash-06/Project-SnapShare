const express = require("express");
const router = express.Router();
const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  createContract,
  getContracts,
  updateContract,
  ownerSignContract,
  deleteContract,
} = require("../controllers/contractController");

router.use(authenticateUser);
router.use(authorizeRoles("studio_owner", "manager"));

router.post("/", createContract);
router.get("/", getContracts);
router.patch("/:id", updateContract);
router.post("/:id/sign", ownerSignContract);
router.delete("/:id", deleteContract);

module.exports = router;
