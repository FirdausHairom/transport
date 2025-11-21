const express = require("express");
const cors = require("cors");

const orderRoutes = require("./routes/orders");
const scheduleRoutes = require("./routes/schedules");
const driverRoutes = require("./routes/drivers");
const stockRoutes = require("./routes/stock");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/orders", orderRoutes);
app.use("/schedule", scheduleRoutes);
app.use("/drivers", driverRoutes);
app.use("/stock", stockRoutes);

// Health check
app.get("/", (req, res) => {
    res.send("Transport Scheduler API is running.. Wiieehhuuu ✔️");
});

module.exports = app;
