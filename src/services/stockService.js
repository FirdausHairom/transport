const { db, FieldValue } = require("../config/firestore");

exports.listStock = async () => {
    const snap = await db.collection("stock").get();
    return snap.docs.map(d => d.data());
};

exports.getStock = async (id) => {
    const doc = await db.collection("stock").doc(id).get();
    return doc.exists ? doc.data() : null;
};

exports.updateStock = async (id, qty) => {
    await db.collection("stock").doc(id).update({ currentQuantity: qty, updatedAt: FieldValue.serverTimestamp() });
    return { id, currentQuantity: qty };
};
