const { db, FieldValue } = require("../config/firestore");
const { v4: uuidv4 } = require("uuid");
const scheduleService = require("./scheduleService");
const stockService = require("./stockService");

exports.createOrder = async (data) => {
    const id = uuidv4();

    const order = {
        id,
        customerName: data.customerName || "Unknown",
        items: data.items || [],
        totalWeight: data.totalWeight || 0,
        status: "pending",
        deliveryAddress: data.deliveryAddress || null,
        deliveryDate: data.deliveryDate || null,
        createdAt: FieldValue.serverTimestamp(),
    };

    // Basic stock check - ensure inventory exists (but do not decrement here)
    for (const it of order.items) {
        const stock = await stockService.getStock(it.itemId);
        if (!stock || stock.currentQuantity < it.quantity) {
            order.status = "pending_stock";
            await db.collection("orders").doc(id).set(order);
            return order;
        }
    }

    await db.collection("orders").doc(id).set(order);

    // Try to auto-schedule
    try {
        await scheduleService.createSchedule({ orderId: id });
    } catch (err) {
        console.warn("Auto schedule failed:", err.message);
    }

    return order;
};

exports.getOrders = async () => {
    const snapshot = await db.collection("orders").orderBy("createdAt", "desc").get();
    return snapshot.docs.map(doc => doc.data());
};

exports.getOrderById = async (id) => {
    const doc = await db.collection("orders").doc(id).get();
    return doc.exists ? doc.data() : null;
};

exports.updateStatus = async (id, status) => {
    await db.collection("orders").doc(id).update({ status });
    return { id, status };
};
