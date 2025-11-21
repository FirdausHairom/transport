const driverService = require("../services/driverService");

exports.login = async (req, res) => {
    // Minimal placeholder - integrate Firebase Auth or custom auth in production
    const { driverId } = req.body;
    if (!driverId) return res.status(400).json({ error: "driverId required" });
    const driver = await driverService.getDriver(driverId);
    if (!driver) return res.status(404).json({ error: "Driver not found" });
    res.json({ ok: true, driver });
};

exports.getJobs = async (req, res) => {
    try {
        const driverId = req.params.id;
        const jobs = await driverService.getJobs(driverId);
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.updateLocation = async (req, res) => {
    try {
        const driverId = req.params.id;
        const { lat, lng, speed } = req.body;
        if (lat == null || lng == null) return res.status(400).json({ error: "lat/lng required" });
        const result = await driverService.updateLocation(driverId, { lat, lng, speed });
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.startJob = async (req, res) => {
    try {
        const { id: driverId, scheduleId } = req.params;
        const result = await driverService.startJob(driverId, scheduleId);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.finishJob = async (req, res) => {
    try {
        const { id: driverId, scheduleId } = req.params;
        const result = await driverService.finishJob(driverId, scheduleId);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};
