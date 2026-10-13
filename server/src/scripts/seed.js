/**
 * Database Initialization & Seed Script for Classio Restaurant System
 * Uses official native MongoDB driver (Zero Mongoose).
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'classio_db';

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI not found in environment variables.');
  process.exit(1);
}

const MENU_ITEMS = [
  { id: 'item_1', itemCode: 'CLS-SOUP-01', name: { bn: 'থাই স্যুপ', en: 'Thai Soup' }, category: 'soups', basePrice: 220, isMathaNosto: true, isAvailable: true, description: { bn: 'প্রন ও চিকেনের স্পেশাল অ্যারোমাটিক থাই স্যুপ', en: 'Rich culinary prawn & chicken aromatic soup' } },
  { id: 'item_2', itemCode: 'CLS-WONT-01', name: { bn: 'ওয়ানথন', en: 'Wonton' }, category: 'soups', basePrice: 180, isMathaNosto: false, isAvailable: true, description: { bn: 'ক্রিস্পি গোল্ডেন ফ্রাইড ওয়ানথন', en: 'Crispy golden fried wonton with sweet chili dip' } },
  { id: 'item_3', itemCode: 'CLS-CHIK-01', name: { bn: 'চিকেন ফ্রাই (২ পিস)', en: 'Chicken Fry (2 pcs)' }, category: 'chicken', basePrice: 190, isMathaNosto: false, isAvailable: true, description: { bn: 'গোল্ডেন ক্রাঞ্চি কোটিং ও রসালো চিকেন', en: 'Golden crunchy crust with tender spiced chicken' } },
  { id: 'item_4', itemCode: 'CLS-BURG-01', name: { bn: 'ক্লাসিও বার্গার', en: 'Classio Burger' }, category: 'burgers', basePrice: 280, isMathaNosto: true, isAvailable: true, description: { bn: 'জুসি প্যাটি, গলানো চিজ ও সিগনেচার স্পাইস সস', en: 'Juicy gourmet patty with melted cheese & sauce' } },
  { id: 'item_5', itemCode: 'CLS-SAND-01', name: { bn: 'ক্লাব স্যান্ডউইচ', en: 'Club Sandwich' }, category: 'burgers', basePrice: 240, isMathaNosto: false, isAvailable: true, description: { bn: 'চিকেন, এগ ও মায়ো সংমিশ্রণে ট্রিপল ডেকার স্যান্ডউইচ', en: 'Triple decker sandwich with chicken, egg & mayo' } },
  { id: 'item_6', itemCode: 'CLS-SAND-02', name: { bn: 'সাব স্যান্ডউইচ', en: 'Sub Sandwich' }, category: 'burgers', basePrice: 220, isMathaNosto: false, isAvailable: true, description: { bn: 'ফ্রেশ বেকারি বনে স্পাইসি চিকেন সাব', en: 'Spicy chicken sub in freshly baked long bun' } },
  { id: 'item_7', itemCode: 'CLS-SHAW-01', name: { bn: 'চিকেন শর্মা', en: 'Chicken Shawarma' }, category: 'chicken', basePrice: 160, isMathaNosto: false, isAvailable: true, description: { bn: 'রসালো চিকেন কিউব ও গার্লিক সসের এরাবিয়ান শর্মা', en: 'Wrapped spiced chicken with signature garlic sauce' } },
  { id: 'item_8', itemCode: 'CLS-MEAT-01', name: { bn: 'মিট বক্স', en: 'Meat Box' }, category: 'chicken', basePrice: 260, isMathaNosto: true, isAvailable: true, description: { bn: 'চিকেন পপকর্ন, ফ্রাইস ও চিজ সসের ভরপুর বক্স', en: 'Loaded box with chicken bites, fries & cheese' } },
  { id: 'item_9', itemCode: 'CLS-PAST-01', name: { bn: 'বেকড পাস্তা', en: 'Baked Pasta' }, category: 'pasta', basePrice: 320, isMathaNosto: false, isAvailable: true, description: { bn: 'ওভেন বেকড ক্রিমি চিজ পাস্তা', en: 'Oven-baked creamy pasta loaded with mozzarella' } },
  { id: 'item_10', itemCode: 'CLS-CHOW-01', name: { bn: 'চিকেন চাউমিন', en: 'Chicken Chow Mein' }, category: 'pasta', basePrice: 260, isMathaNosto: false, isAvailable: true, description: { bn: 'ওয়াক ফ্রাইড চাইনিজ স্টাইল চিকেন নুডলস', en: 'Wok-tossed Chinese noodles with chicken & veg' } },
  { id: 'item_11', itemCode: 'CLS-TEND-01', name: { bn: 'চিকেন টেন্ডার্স', en: 'Chicken Tenders' }, category: 'chicken', basePrice: 210, isMathaNosto: false, isAvailable: true, description: { bn: 'ক্রাঞ্চি চিকেন স্ট্রিপস উইথ ডিপিং সস', en: 'Crunchy boneless chicken strips with dip' } },
  { id: 'item_12', itemCode: 'CLS-TEHR-01', name: { bn: 'চিকেন তেহারি', en: 'Chicken Tehari' }, category: 'chicken', basePrice: 250, isMathaNosto: false, isAvailable: true, description: { bn: 'স্পেশাল খাঁটি সরিষার তেলে রান্না করা চিকেন তেহারি', en: 'Aromatic mustard oil rice with tender chicken' } },
  { id: 'item_13', itemCode: 'CLS-SIZZ-01', name: { bn: 'চিকেন সিজলিং', en: 'Chicken Sizzling' }, category: 'chicken', basePrice: 340, isMathaNosto: false, isAvailable: true, description: { bn: 'হট আয়রন প্লেটে ধোঁয়া ওঠা চিকেন ও ক্যাপসিকাম', en: 'Sizzling hot platter with chicken & capsicum' } },
  { id: 'item_14', itemCode: 'CLS-BBQC-01', name: { bn: 'বারবিকিউ চিকেন', en: 'BBQ Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true, description: { bn: 'স্মোকি স্পাইসি বারবিকিউ সসে মেরিনেট করা চিকেন', en: 'Flame grilled chicken glazed in smoky BBQ sauce' } },
  { id: 'item_15', itemCode: 'CLS-MASA-01', name: { bn: 'মশলা চিকেন', en: 'Masala Chicken' }, category: 'chicken', basePrice: 270, isMathaNosto: false, isAvailable: true, description: { bn: 'ঐতিহ্যবাহী মশলায় ভুনা রসালো চিকেন', en: 'Rich traditional spicy chicken curry' } },
  { id: 'item_16', itemCode: 'CLS-MEXI-01', name: { bn: 'মেক্সিকান চিকেন', en: 'Mexican Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true, description: { bn: 'ট্যাঙ্গি মেক্সিকান হার্ব ও চিলি ফ্লেক্স চিকেন', en: 'Zesty Mexican herb infused spicy chicken' } },
  { id: 'item_17', itemCode: 'CLS-WING-01', name: { bn: 'চিকেন উইংস (৬ পিস)', en: 'Chicken Wings (6 pcs)' }, category: 'chicken', basePrice: 200, isMathaNosto: false, isAvailable: true, description: { bn: 'স্পাইসি হট অ্যান্ড সুইট ক্রিস্পি উইংস', en: 'Hot & sweet glazed crispy chicken wings' } },
  { id: 'item_18', itemCode: 'CLS-COKE-01', name: { bn: 'কোকাকোলা (২৫০ মি.লি.)', en: 'Coca-Cola (250ml)' }, category: 'beverages', basePrice: 40, isMathaNosto: false, isAvailable: false, description: { bn: 'ঠান্ডা রিফ্রেশিং কোকাকোলা', en: 'Chilled refreshing Coca-Cola can' } },
  { id: 'item_19', itemCode: 'CLS-MOJO-01', name: { bn: 'মোজো (২৫০ মি.লি.)', en: 'Mojo (250ml)' }, category: 'beverages', basePrice: 30, isMathaNosto: false, isAvailable: false, description: { bn: 'ঠান্ডা মোজো কোলা', en: 'Chilled Mojo cola' } },
  { id: 'item_20', itemCode: 'CLS-FRUT-01', name: { bn: 'ফ্রুটিকা জুস', en: 'Frutika Juice' }, category: 'beverages', basePrice: 45, isMathaNosto: false, isAvailable: false, description: { bn: 'ম্যাঙ্গো ফ্রুট ড্রিংক', en: 'Refreshing mango fruit drink' } },
  { id: 'item_21', itemCode: 'CLS-WATR-01', name: { bn: 'মিনারেল ওয়াটার (৫০০ মি.লি.)', en: 'Mineral Water (500ml)' }, category: 'beverages', basePrice: 20, isMathaNosto: false, isAvailable: false, description: { bn: 'বিশুদ্ধ বোতলজাত পানি', en: 'Pure packaged drinking water' } }
];

const CATEGORIES = [
  { id: 'all', code: 'ALL', name: { bn: 'সকল আইটেম', en: 'All Items' } },
  { id: 'soups', code: 'SOUPS', name: { bn: 'স্যুপ ও স্টার্টার', en: 'Soups & Starters' } },
  { id: 'burgers', code: 'BURGERS', name: { bn: 'বার্গার ও স্যান্ডউইচ', en: 'Burgers & Sandwiches' } },
  { id: 'pasta', code: 'PASTA', name: { bn: 'পাস্তা ও চাউমিন', en: 'Pasta & Chow Mein' } },
  { id: 'chicken', code: 'CHICKEN', name: { bn: 'চিকেন স্পেশাল', en: 'Chicken Specials' } },
  { id: 'beverages', code: 'BEVERAGES', name: { bn: 'পানীয় ও বেভারেজ', en: 'Drinks & Beverages' } },
];

const DELIVERY_ZONES = [
  { id: 'zone_1', code: 'DSC-CAMPUS', name: 'Daffodil Smart City (Campus & Halls)', fee: 50, estimatedMinutes: '20-30', isActive: true },
  { id: 'zone_2', code: 'ASHULIA-MODEL', name: 'Ashulia Model Town / Dattapara', fee: 60, estimatedMinutes: '30-40', isActive: true },
  { id: 'zone_3', code: 'KHAGAN', name: 'Khagan / Choto Bashaboo', fee: 60, estimatedMinutes: '30-40', isActive: true },
  { id: 'zone_4', code: 'BIRULIA', name: 'Birulia Road / Akran', fee: 70, estimatedMinutes: '35-45', isActive: true },
  { id: 'zone_5', code: 'SAVAR-GATE', name: 'Savar Cantonment Gate / Baipail', fee: 80, estimatedMinutes: '40-50', isActive: true },
];

async function seed() {
  const client = new MongoClient(MONGODB_URI);

  try {
    console.log(`Connecting to MongoDB Atlas cluster...`);
    await client.connect();
    console.log(`Successfully connected! Database: ${DB_NAME}`);
    const db = client.db(DB_NAME);

    // 1. Ensure indexes
    console.log('Ensuring indexes...');
    await db.collection('menu_items').createIndex({ id: 1 }, { unique: true });
    await db.collection('menu_items').createIndex({ itemCode: 1 }, { unique: true });
    await db.collection('menu_items').createIndex({ category: 1, isAvailable: 1 });

    await db.collection('delivery_zones').createIndex({ id: 1 }, { unique: true });

    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ role: 1, isActive: 1 });

    await db.collection('orders').createIndex({ orderRef: 1 }, { unique: true });
    await db.collection('orders').createIndex({ orderToken: 1 }, { unique: true });
    await db.collection('orders').createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true });
    await db.collection('orders').createIndex({ orderStatus: 1, createdAt: -1 });

    // 2. Seed Menu Items
    console.log(`Seeding menu items (${MENU_ITEMS.length} items)...`);
    for (const item of MENU_ITEMS) {
      await db.collection('menu_items').updateOne(
        { id: item.id },
        { $set: { ...item, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    // 3. Seed Categories
    console.log(`Seeding categories...`);
    for (const cat of CATEGORIES) {
      await db.collection('menu_categories').updateOne(
        { id: cat.id },
        { $set: { ...cat, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    // 4. Seed Delivery Zones
    console.log(`Seeding delivery zones...`);
    for (const zone of DELIVERY_ZONES) {
      await db.collection('delivery_zones').updateOne(
        { id: zone.id },
        { $set: { ...zone, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    // 5. Seed Initial Staff Users
    console.log(`Seeding staff user accounts (Owner, Cashier, Kitchen)...`);
    const defaultPasswordHash = await bcrypt.hash('Classio@2026', 10);

    const initialUsers = [
      {
        username: 'owner',
        fullName: 'Classio Owner',
        role: 'Owner',
        passwordHash: defaultPasswordHash,
        isActive: true,
        phone: '01700112233',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: 'cashier',
        fullName: 'Classio Cashier',
        role: 'Cashier',
        passwordHash: defaultPasswordHash,
        isActive: true,
        phone: '01800112233',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: 'kitchen',
        fullName: 'Kitchen Head Chef',
        role: 'Kitchen',
        passwordHash: defaultPasswordHash,
        isActive: true,
        phone: '01900112233',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    for (const user of initialUsers) {
      await db.collection('users').updateOne(
        { username: user.username },
        {
          $setOnInsert: {
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            passwordHash: user.passwordHash,
            isActive: true,
            phone: user.phone,
            createdAt: user.createdAt
          },
          $set: { updatedAt: new Date() }
        },
        { upsert: true }
      );
    }

    // 6. Seed Ingredients, Recipes, and Batches
    const { DEFAULT_INGREDIENTS, DEFAULT_RECIPES, DEFAULT_BATCHES } = require('../modules/inventory/inventory.repository');
    console.log(`Seeding ingredients (${DEFAULT_INGREDIENTS.length} items)...`);
    for (const ing of DEFAULT_INGREDIENTS) {
      await db.collection('ingredients').updateOne(
        { id: ing.id },
        { $set: { ...ing, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    console.log(`Seeding recipes (${DEFAULT_RECIPES.length} BOMs)...`);
    for (const rec of DEFAULT_RECIPES) {
      await db.collection('recipes').updateOne(
        { itemId: rec.itemId },
        { $set: { ...rec, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    console.log(`Seeding FIFO inventory batches (${DEFAULT_BATCHES.length} batches)...`);
    for (const bat of DEFAULT_BATCHES) {
      await db.collection('inventory_batches').updateOne(
        { id: bat.id },
        { $set: { ...bat, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    // 7. Report collection counts
    const itemCount = await db.collection('menu_items').countDocuments();
    const zoneCount = await db.collection('delivery_zones').countDocuments();
    const userCount = await db.collection('users').countDocuments();
    const ingCount = await db.collection('ingredients').countDocuments();
    const recCount = await db.collection('recipes').countDocuments();
    const batCount = await db.collection('inventory_batches').countDocuments();

    console.log('\n--- MongoDB Atlas Seed Completed Successfully! ---');
    console.log(`Database: ${DB_NAME}`);
    console.log(`Collection 'menu_items': ${itemCount} documents`);
    console.log(`Collection 'delivery_zones': ${zoneCount} documents`);
    console.log(`Collection 'users': ${userCount} documents`);
    console.log(`Collection 'ingredients': ${ingCount} documents`);
    console.log(`Collection 'recipes': ${recCount} documents`);
    console.log(`Collection 'inventory_batches': ${batCount} documents`);
    console.log('--------------------------------------------------\n');
  } catch (err) {
    console.error('Seed execution error:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
