const express = require("express");

const router = express.Router();

const {
  createEvent,
  getEvents,
  getEventById,
  deleteEvent,
} = require("../controllers/eventController");

router.post("/", createEvent);

router.get("/", getEvents);

router.get("/:id", getEventById);

router.delete("/:id", deleteEvent);

module.exports = router;