const { db, FieldValue } = require("../config/firestore");
const { v4: uuidv4 } = require("uuid");

/**
 * Basic scheduling algorithm:
 * - If payload.orderId provided: load order
 * - Find vehicles where status == 'available' and capacity >= order totalWeight (or sum of items weight)
 * - Find drivers linked to vehicle or available drivers
 * - Create schedule document and update order with scheduleId, assignedDriver, assignedVehicle
 */

exports.createSchedule = async (payload) => {
    if (!payload || !payload.orderId) throw new Error("orderId required");

    const orderSnap = await db.collection("orders").doc(payload.orderId).get();
    if (!orderSnap.exists) throw new Error("Order not found");
    const order = orderSnap.data();
    if (order.status === "pending_stock") {
        throw new Error("Order pending stock");
    }

    // compute required capacity (simple use of totalWeight)
    const required = order.totalWeight || 0;

    // find candidate vehicles
    const vehiclesSnap = await db.collection("vehicles")
        .where("status", "==", "available")
        .get();

    let vehicle = null;
    for (const v of vehiclesSnap.docs) {
        const data = v.data();
        if ((data.capacity || 0) >= required) {
            vehicle = { id: v.id, ...data };
            break;
        }
    }

    if (!vehicle) {
        // mark order pending vehicle
        await db.collection("orders").doc(order.id).update({ status: "pending_vehicle" });
        return { ok: false, reason: "no_vehicle" };
    }

    // find driver: prefer vehicle.driverId or any available driver
    let driver = null;
    if (vehicle.driverId) {
        const d = await db.collection("drivers").doc(vehicle.driverId).get();
        if (d.exists && (d.data().status === "available" || !d.data().status)) {
            driver = { id: d.id, ...d.data() };
        }
    }
    if (!driver) {
        const driversSnap = await db.collection("drivers").where("status", "==", "available").limit(1).get();
        if (!driversSnap.empty) {
            const d = driversSnap.docs[0];
            driver = { id: d.id, ...d.data() };
        }
    }

    if (!driver) {
        await db.collection("orders").doc(order.id).update({ status: "pending_driver" });
        return { ok: false, reason: "no_driver" };
    }

    // create schedule
    const scheduleId = uuidv4();
    const schedule = {
        id: scheduleId,
        orderId: order.id,
        vehicleId: vehicle.id,
        driverId: driver.id,
        status: "assigned",
        createdAt: FieldValue.serverTimestamp(),
        estimatedDeparture: payload.estimatedDeparture || null,
        estimatedArrival: payload.estimatedArrival || null
    };

    await db.collection("schedules").doc(scheduleId).set(schedule);

    // update vehicle and driver status
    await db.collection("vehicles").doc(vehicle.id).update({ status: "busy" });
    await db.collection("drivers").doc(driver.id).update({ status: "assigned" });

    // update order
    await db.collection("orders").doc(order.id).update({
        status: "scheduled",
        assignedDriver: driver.id,
        assignedVehicle: vehicle.id,
        scheduleId
    });

    return { ok: true, schedule };
};

exports.getScheduleById = async (id) => {
    const doc = await db.collection("schedules").doc(id).get();
    return doc.exists ? doc.data() : null;
};

exports.listSchedules = async () => {
    const snap = await db.collection("schedules").orderBy("createdAt", "desc").get();
    return snap.docs.map(d => d.data());
};
