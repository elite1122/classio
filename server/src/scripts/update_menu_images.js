require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'classio_db';

const imageMap = {
  'item_1': '/images/dishes/classio-thai-soup.webp',
  'item_2': '/images/dishes/classio-wonton.webp',
  'item_3': '/images/dishes/classio-chicken-fry.webp',
  'item_4': '/images/dishes/classio-burger.webp',
  'item_5': '/images/dishes/classio-club-sandwich.webp',
  'item_6': '/images/dishes/classio-sub-sandwich.webp',
  'item_7': '/images/dishes/classio-chicken-shawarma.webp',
  'item_8': '/images/dishes/classio-meat-box.webp',
  'item_9': '/images/dishes/classio-baked-pasta.webp',
  'item_10': '/images/dishes/classio-chicken-chow-mein.webp',
  'item_11': '/images/dishes/classio-chicken-tenders.webp',
  'item_12': '/images/dishes/classio-chicken-tehari.webp',
  'item_13': '/images/dishes/classio-chicken-sizzling.webp',
  'item_14': '/images/dishes/classio-bbq-chicken.webp',
  'item_15': '/images/dishes/classio-masala-chicken.webp',
  'item_16': '/images/dishes/classio-mexican-chicken.webp',
  'item_17': '/images/dishes/classio-chicken-wings.webp'
};

async function updateImages() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('menu_items');

    for (const [id, imageUrl] of Object.entries(imageMap)) {
      const res = await collection.updateOne({ id }, { $set: { imageUrl } });
      console.log(`Updated ${id} -> ${imageUrl} (matched: ${res.matchedCount})`);
    }

    console.log('Successfully updated all menu item images in MongoDB Atlas!');
  } catch (err) {
    console.error('Error updating images:', err);
  } finally {
    await client.close();
  }
}

updateImages();
