const express = require("express");
const router = express.Router();
const scheduleController = require("../controllers/scheduleController");

// Create schedule (manual or trigger)
router.post("/create", scheduleController.createSchedule);

// Get schedule by id
router.get("/:id", scheduleController.getScheduleById);

// List schedules
router.get("/", scheduleController.listSchedules);

module.exports = router;
