/**
 * Simple seeding script to populate Firestore with sample vehicles, drivers, stock.
 * Run locally after setting FIREBASE_SERVICE_ACCOUNT env var:
 * node src/seed/seed.js
 */
require("dotenv").config();
const { db } = require("../config/firestore");

async function seed() {
    const vehicles = [
        { id: "veh-1", plate: "ABC123", capacity: 2000, driverId: "drv-1", status: "available" },
        { id: "veh-2", plate: "XYZ789", capacity: 5000, driverId: null, status: "available" }
    ];
    const drivers = [
        { id: "drv-1", name: "John Driver", phone: "0123456789", status: "available" },
        { id: "drv-2", name: "Sara Driver", phone: "0987654321", status: "available" }
    ];
    const stock = [
        { id: "item-1", name: "Cement 25kg", currentQuantity: 100, unit: "bag", lowThreshold: 10 },
        { id: "item-2", name: "Steel Rod 10mm", currentQuantity: 500, unit: "pcs", lowThreshold: 50 }
    ];

    for (const v of vehicles) {
        await db.collection("vehicles").doc(v.id).set(v);
    }
    for (const d of drivers) {
        await db.collection("drivers").doc(d.id).set(d);
    }
    for (const s of stock) {
        await db.collection("stock").doc(s.id).set(s);
    }
    console.log("Seeding complete");
    process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
