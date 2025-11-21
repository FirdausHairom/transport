const express = require("express");
const router = express.Router();
const stockController = require("../controllers/stockController");

router.get("/", stockController.listStock);
router.get("/:id", stockController.getStock);
router.patch("/:id", stockController.updateStock);

module.exports = router;
