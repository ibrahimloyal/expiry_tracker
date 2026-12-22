// 1. Create (or open) the database on this phone
const db = new Dexie("expiryTracker");

// 2. Describe its tables
db.version(1).stores({
  products: "barcode",
  batches: "++id, barcode, expiry"
});

// 3. Save one batch of stock
async function saveBatch(item) {
  if (item.barcode) {
    await db.products.put({ barcode: item.barcode, name: item.name });
  }
  await db.batches.add(item);
}

// 4. Get all batches, soonest expiry first
function getBatchesByExpiry() {
  return db.batches.orderBy("expiry").toArray();
}

// 5. Look up a product name from a barcode
function findProduct(barcode) {
  return db.products.get(barcode);
}

// 6. Delete a batch (for example when it is sold out)
function deleteBatch(id) {
  return db.batches.delete(id);
}