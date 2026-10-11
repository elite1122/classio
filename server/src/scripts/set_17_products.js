const { connectDB, getDB, closeDB } = require('../config/db');

async function run() {
  await connectDB();
  const db = getDB();

  // 17 authentic items from Classio Daily Kitchen Output & Leftovers sheet
  const activeIds = [
    'item_1', 'item_2', 'item_3', 'item_4', 'item_5', 'item_6', 'item_7',
    'item_8', 'item_9', 'item_10', 'item_11', 'item_12', 'item_13', 'item_14',
    'item_15', 'item_16', 'item_17'
  ];

  // Set 17 items to isAvailable: true
  const res1 = await db.collection('menu_items').updateMany(
    { id: { $in: activeIds } },
    { $set: { isAvailable: true } }
  );

  // Set all other items to isAvailable: false
  const res2 = await db.collection('menu_items').updateMany(
    { id: { $nin: activeIds } },
    { $set: { isAvailable: false } }
  );

  console.log('Activated 17 items, matched:', res1.matchedCount);
  console.log('Turned OFF other items, modified:', res2.modifiedCount);

  const activeItems = await db.collection('menu_items').find({ isAvailable: true }).toArray();
  console.log(`\nTotal Active Products in Database: ${activeItems.length}`);
  activeItems.forEach((item, idx) => {
    console.log(`${idx + 1}. [${item.id}] ${item.name.en} / ${item.name.bn} (${item.basePrice} BDT)`);
  });

  await closeDB();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
