const stockService = require("../services/stockService");

exports.listStock = async (req, res) => {
    try {
        const list = await stockService.listStock();
        res.json(list);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.getStock = async (req, res) => {
    try {
        const id = req.params.id;
        const item = await stockService.getStock(id);
        if (!item) return res.status(404).json({ error: "Stock not found" });
        res.json(item);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.updateStock = async (req, res) => {
    try {
        const id = req.params.id;
        const qty = req.body.quantity;
        const result = await stockService.updateStock(id, qty);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};
