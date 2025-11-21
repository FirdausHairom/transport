const { db } = require("../config/firestore");

// Generic helper service if needed later
exports.getDoc = async (collection, id) => {
    const doc = await db.collection(collection).doc(id).get();
    return doc.exists ? doc.data() : null;
};
