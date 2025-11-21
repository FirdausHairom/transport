const scheduleService = require("../services/scheduleService");

exports.createSchedule = async (req, res) => {
    try {
        // either pass { orderId } or full schedule object
        const payload = req.body;
        const result = await scheduleService.createSchedule(payload);
        res.status(201).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.getScheduleById = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await scheduleService.getScheduleById(id);
        if (!result) return res.status(404).json({ error: "Schedule not found" });
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.listSchedules = async (req, res) => {
    try {
        const result = await scheduleService.listSchedules();
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};
