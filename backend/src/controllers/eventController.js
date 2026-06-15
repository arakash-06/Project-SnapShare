const Event = require("../models/Event");
const generateQRCode = require("../services/qrService");

// CREATE EVENT
const createEvent = async (req, res) => {
  try {

    const {
      eventName,
      eventDate,
      eventLocation,
      eventDescription,
    } = req.body;

    const event = await Event.create({
      eventName,
      eventDate,
      eventLocation,
      eventDescription,
    });

   const guestUrl =
  `http://localhost:5173/event/${event._id}`;

    const qrCodeUrl =
      await generateQRCode(guestUrl);

    event.qrCodeUrl = qrCodeUrl;

    await event.save();

    res.status(201).json({
      success: true,
      event,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};// GET ALL EVENTS
const getEvents = async (req, res) => {
  try {

    const events = await Event.find();

    res.status(200).json({
      success: true,
      count: events.length,
      events,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// GET EVENT BY ID
const getEventById = async (req, res) => {
  try {

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.json({
      success: true,
      event,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// DELETE EVENT
const deleteEvent = async (req, res) => {
  try {

    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Event deleted",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  deleteEvent,
};