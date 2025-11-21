const express = require("express");
const router = express.Router();
const driverController = require("../controllers/driverController");

// Driver login placeholder (implement auth separately)
router.post("/login", driverController.login);

// Get driver jobs
router.get("/:id/jobs", driverController.getJobs);

// Update driver location (GPS)
router.post("/:id/location", driverController.updateLocation);

// Start job
router.post("/:id/start/:scheduleId", driverController.startJob);

// Finish job
router.post("/:id/finish/:scheduleId", driverController.finishJob);

module.exports = router;
