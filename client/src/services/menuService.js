import api from './api';

// Fallback catalog in case backend is offline
export const FALLBACK_MENU_ITEMS = [
  { id: 'item_1', itemCode: 'CLS-SOUP-01', name: { bn: 'থাই স্যুপ', en: 'Thai Soup' }, category: 'soups', basePrice: 220, isMathaNosto: true, isAvailable: true, imageUrl: '/images/dishes/classio-thai-soup.webp', description: { bn: 'প্রন ও চিকেনের স্পেশাল অ্যারোমাটিক থাই স্যুপ', en: 'Rich culinary prawn & chicken aromatic soup' } },
  { id: 'item_2', itemCode: 'CLS-WONT-01', name: { bn: 'ওয়ানথন', en: 'Wonton' }, category: 'soups', basePrice: 180, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-wonton.webp', description: { bn: 'ক্রিস্পি গোল্ডেন ফ্রাইড ওয়ানথন', en: 'Crispy golden fried wonton with sweet chili dip' } },
  { id: 'item_3', itemCode: 'CLS-CHIK-01', name: { bn: 'চিকেন ফ্রাই (২ পিস)', en: 'Chicken Fry (2 pcs)' }, category: 'chicken', basePrice: 190, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-fry.webp', description: { bn: 'গোল্ডেন ক্রাঞ্চি কোটিং ও রসালো চিকেন', en: 'Golden crunchy crust with tender spiced chicken' } },
  { id: 'item_4', itemCode: 'CLS-BURG-01', name: { bn: 'ক্লাসিও বার্গার', en: 'Classio Burger' }, category: 'burgers', basePrice: 280, isMathaNosto: true, isAvailable: true, imageUrl: '/images/dishes/classio-burger.webp', description: { bn: 'জুসি প্যাটি, গলানো চিজ ও সিগনেচার স্পাইস সস', en: 'Juicy gourmet patty with melted cheese & sauce' } },
  { id: 'item_5', itemCode: 'CLS-SAND-01', name: { bn: 'ক্লাব স্যান্ডউইচ', en: 'Club Sandwich' }, category: 'burgers', basePrice: 240, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-club-sandwich.webp', description: { bn: 'চিকেন, এগ ও মায়ো সংমিশ্রণে ট্রিপল ডেকার স্যান্ডউইচ', en: 'Triple decker sandwich with chicken, egg & mayo' } },
  { id: 'item_6', itemCode: 'CLS-SAND-02', name: { bn: 'সাব স্যান্ডউইচ', en: 'Sub Sandwich' }, category: 'burgers', basePrice: 220, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-sub-sandwich.webp', description: { bn: 'ফ্রেশ বেকারি বনে স্পাইসি চিকেন সাব', en: 'Spicy chicken sub in freshly baked long bun' } },
  { id: 'item_7', itemCode: 'CLS-SHAW-01', name: { bn: 'চিকেন শর্মা', en: 'Chicken Shawarma' }, category: 'chicken', basePrice: 160, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-shawarma.webp', description: { bn: 'রসালো চিকেন কিউব ও গার্লিক সসের এরাবিয়ান শর্মা', en: 'Wrapped spiced chicken with signature garlic sauce' } },
  { id: 'item_8', itemCode: 'CLS-MEAT-01', name: { bn: 'মিট বক্স', en: 'Meat Box' }, category: 'chicken', basePrice: 260, isMathaNosto: true, isAvailable: true, imageUrl: '/images/dishes/classio-meat-box.webp', description: { bn: 'চিকেন পপকর্ন, ফ্রাইস ও চিজ সসের ভরপুর বক্স', en: 'Loaded box with chicken bites, fries & cheese' } },
  { id: 'item_9', itemCode: 'CLS-PAST-01', name: { bn: 'বেকড পাস্তা', en: 'Baked Pasta' }, category: 'pasta', basePrice: 320, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-baked-pasta.webp', description: { bn: 'ওভেন বেকড ক্রিমি চিজ পাস্তা', en: 'Oven-baked creamy pasta loaded with mozzarella' } },
  { id: 'item_10', itemCode: 'CLS-CHOW-01', name: { bn: 'চিকেন চাউমিন', en: 'Chicken Chow Mein' }, category: 'pasta', basePrice: 260, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-chow-mein.webp', description: { bn: 'ওয়াক ফ্রাইড চাইনিজ স্টাইল চিকেন নুডলস', en: 'Wok-tossed Chinese noodles with chicken & veg' } },
  { id: 'item_11', itemCode: 'CLS-TEND-01', name: { bn: 'চিকেন টেন্ডার্স', en: 'Chicken Tenders' }, category: 'chicken', basePrice: 210, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-tenders.webp', description: { bn: 'ক্রাঞ্চি চিকেন স্ট্রিপস উইথ ডিপিং সস', en: 'Crunchy boneless chicken strips with dip' } },
  { id: 'item_12', itemCode: 'CLS-TEHR-01', name: { bn: 'চিকেন তেহারি', en: 'Chicken Tehari' }, category: 'chicken', basePrice: 250, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-tehari.webp', description: { bn: 'স্পেশাল খাঁটি সরিষার তেলে রান্না করা চিকেন তেহারি', en: 'Aromatic mustard oil rice with tender chicken' } },
  { id: 'item_13', itemCode: 'CLS-SIZZ-01', name: { bn: 'চিকেন সিজলিং', en: 'Chicken Sizzling' }, category: 'chicken', basePrice: 340, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-sizzling.webp', description: { bn: 'হট আয়রন প্লেটে ধোঁয়া ওঠা চিকেন ও ক্যাপসিকাম', en: 'Sizzling hot platter with chicken & capsicum' } },
  { id: 'item_14', itemCode: 'CLS-BBQC-01', name: { bn: 'বারবিকিউ চিকেন', en: 'BBQ Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-bbq-chicken.webp', description: { bn: 'স্মোকি স্পাইসি বারবিকিউ সসে মেরিনেট করা চিকেন', en: 'Flame grilled chicken glazed in smoky BBQ sauce' } },
  { id: 'item_15', itemCode: 'CLS-MASA-01', name: { bn: 'মশলা চিকেন', en: 'Masala Chicken' }, category: 'chicken', basePrice: 270, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-masala-chicken.webp', description: { bn: 'ঐতিহ্যবাহী মশলায় ভুনা রসালো চিকেন', en: 'Rich traditional spicy chicken curry' } },
  { id: 'item_16', itemCode: 'CLS-MEXI-01', name: { bn: 'মেক্সিকান চিকেন', en: 'Mexican Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-mexican-chicken.webp', description: { bn: 'ট্যাঙ্গি মেক্সিকান হার্ব ও চিলি ফ্লেক্স চিকেন', en: 'Zesty Mexican herb infused spicy chicken' } },
  { id: 'item_17', itemCode: 'CLS-WING-01', name: { bn: 'চিকেন উইংস (৬ পিস)', en: 'Chicken Wings (6 pcs)' }, category: 'chicken', basePrice: 200, isMathaNosto: false, isAvailable: true, imageUrl: '/images/dishes/classio-chicken-wings.webp', description: { bn: 'স্পাইসি হট অ্যান্ড সুইট ক্রিস্পি উইংস', en: 'Hot & sweet glazed crispy chicken wings' } },
  { id: 'item_18', itemCode: 'CLS-COKE-01', name: { bn: 'কোকাকোলা (২৫০ মি.লি.)', en: 'Coca-Cola (250ml)' }, category: 'beverages', basePrice: 40, isMathaNosto: false, isAvailable: false, description: { bn: 'ঠান্ডা রিফ্রেশিং কোকাকোলা', en: 'Chilled refreshing Coca-Cola can' } },
  { id: 'item_19', itemCode: 'CLS-MOJO-01', name: { bn: 'মোজো (২৫০ মি.লি.)', en: 'Mojo (250ml)' }, category: 'beverages', basePrice: 30, isMathaNosto: false, isAvailable: false, description: { bn: 'ঠান্ডা মোজো কোলা', en: 'Chilled Mojo cola' } },
  { id: 'item_20', itemCode: 'CLS-FRUT-01', name: { bn: 'ফ্রুটিকা জুস', en: 'Frutika Juice' }, category: 'beverages', basePrice: 45, isMathaNosto: false, isAvailable: false, description: { bn: 'ম্যাঙ্গো ফ্রুট ড্রিংক', en: 'Refreshing mango fruit drink' } },
  { id: 'item_21', itemCode: 'CLS-WATR-01', name: { bn: 'মিনারেল ওয়াটার (৫০০ মি.লি.)', en: 'Mineral Water (500ml)' }, category: 'beverages', basePrice: 20, isMathaNosto: false, isAvailable: false, description: { bn: 'বিশুদ্ধ বোতলজাত পানি', en: 'Pure packaged drinking water' } }
];

export async function fetchMenuItems(category = 'all') {
  try {
    const params = category && category !== 'all' ? { category } : {};
    const res = await api.get('/menu/items', { params });
    if (res?.success && Array.isArray(res.data)) {
      return res.data.filter((i) => i.isAvailable !== false);
    }
    const fallbackActive = FALLBACK_MENU_ITEMS.filter((i) => i.isAvailable !== false);
    if (category && category !== 'all') {
      return fallbackActive.filter((i) => i.category === category);
    }
    return fallbackActive;
  } catch (err) {
    console.warn('[MenuService] Failed to load remote items, using fallback catalog:', err?.message || err);
    const fallbackActive = FALLBACK_MENU_ITEMS.filter((i) => i.isAvailable !== false);
    if (category && category !== 'all') {
      return fallbackActive.filter((i) => i.category === category);
    }
    return fallbackActive;
  }
}

export async function fetchCategories() {
  try {
    const res = await api.get('/menu/categories');
    if (res?.success && Array.isArray(res.data)) {
      return res.data;
    }
    return null;
  } catch (err) {
    console.warn('[MenuService] Failed to load remote categories, using defaults:', err?.message || err);
    return null;
  }
}

export async function updateMenuItem(id, payload) {
  const res = await api.patch(`/menu/items/${id}`, payload);
  return res;
}
