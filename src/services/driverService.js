const { db, FieldValue } = require("../config/firestore");

exports.getDriver = async (id) => {
    const doc = await db.collection("drivers").doc(id).get();
    return doc.exists ? doc.data() : null;
};

exports.getJobs = async (driverId) => {
    const snap = await db.collection("schedules").where("driverId", "==", driverId).where("status", "in", ["assigned","in_transit"]).get();
    return snap.docs.map(d => d.data());
};

exports.updateLocation = async (driverId, { lat, lng, speed }) => {
    const payload = {
        driverId,
        lat,
        lng,
        speed: speed || 0,
        timestamp: FieldValue.serverTimestamp()
    };
    await db.collection("locations").add(payload);
    // also update driver's last known
    await db.collection("drivers").doc(driverId).set({ lastLocation: payload, status: "available" }, { merge: true });
    return { ok: true };
};

exports.startJob = async (driverId, scheduleId) => {
    const ref = db.collection("schedules").doc(scheduleId);
    const snap = await ref.get();
    if (!snap.exists) throw new Error("Schedule not found");
    await ref.update({ status: "in_transit", startedAt: FieldValue.serverTimestamp() });
    await db.collection("orders").doc(snap.data().orderId).update({ status: "delivering" });
    await db.collection("drivers").doc(driverId).update({ status: "delivering" });
    return { ok: true };
};

exports.finishJob = async (driverId, scheduleId) => {
    const ref = db.collection("schedules").doc(scheduleId);
    const snap = await ref.get();
    if (!snap.exists) throw new Error("Schedule not found");
    await ref.update({ status: "completed", completedAt: FieldValue.serverTimestamp() });
    await db.collection("orders").doc(snap.data().orderId).update({ status: "delivered" });
    await db.collection("drivers").doc(driverId).update({ status: "available" });
    // decrement stock based on order items
    const order = (await db.collection("orders").doc(snap.data().orderId).get()).data();
    for (const it of order.items || []) {
        const stockDoc = db.collection("stock").doc(it.itemId);
        await db.runTransaction(async (t) => {
            const s = await t.get(stockDoc);
            if (!s.exists) return;
            const newQty = (s.data().currentQuantity || 0) - (it.quantity || 0);
            t.update(stockDoc, { currentQuantity: newQty, updatedAt: FieldValue.serverTimestamp() });
        });
    }
    return { ok: true };
};
