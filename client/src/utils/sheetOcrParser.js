/**
 * Sheet OCR & Smart Table Parser
 * Supports Classio's two standard daily paperwork templates:
 * 1. Daily Kitchen Output & Leftovers
 * 2. Classio Bazar Inventory & Sell Sheet
 */
import { createWorker } from 'tesseract.js';

export const STANDARD_KITCHEN_ITEMS = [
  'Thai Soup',
  'Wonton',
  'Chicken Fry',
  'Burger',
  'Club Sandwich',
  'Sub Sandwich',
  'Chicken Shawarma',
  'Meat Box',
  'Baked Pasta',
  'Chicken Chow Mein',
  'Chicken Tenders',
  'Chicken Tehari',
  'Chicken Sizzling',
  'BBQ Chicken',
  'Masala Chicken',
  'Mexican Chicken',
  'Chicken Wings'
];

export const STANDARD_BAZAR_ITEMS = [
  'Daffodil Market',
  'Tea / Coffee',
  'Chicken',
  'Coca-Cola',
  'Mojo',
  'Frutika',
  'Tissue',
  'Water',
  'Bread Bun',
  'Launch (Staff Meal)',
  'Rent',
  'Others Bill',
  'Others',
  'Cash Received'
];

/**
 * Preprocesses an image to improve contrast and clarity for OCR recognition
 */
export function preprocessImageForOcr(imageSource) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      // Limit size while retaining high resolution for legible OCR
      const maxDim = 2000;
      let width = img.width;
      let height = img.height;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      // Apply grayscale and contrast stretch
      const imgData = ctx.getImageData(0, 0, width, height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        // Luminance
        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Contrast enhancement
        const contrast = (gray - 128) * 1.35 + 128;
        const clamped = Math.max(0, Math.min(255, contrast));
        d[i] = clamped;
        d[i + 1] = clamped;
        d[i + 2] = clamped;
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      resolve(typeof imageSource === 'string' ? imageSource : '');
    };
    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else if (imageSource instanceof File || imageSource instanceof Blob) {
      img.src = URL.createObjectURL(imageSource);
    }
  });
}

/**
 * Recognizes text from image via Tesseract OCR worker
 */
export async function runOcrOnImage(imageSource, onProgress) {
  let worker = null;
  try {
    const processedUrl = await preprocessImageForOcr(imageSource);
    worker = await createWorker('eng');
    
    // Tesseract progress listener
    if (onProgress) {
      onProgress({ status: 'initializing', progress: 0.15 });
    }

    const ret = await worker.recognize(processedUrl || imageSource);
    
    if (onProgress) {
      onProgress({ status: 'done', progress: 1.0 });
    }

    await worker.terminate();
    return ret.data;
  } catch (err) {
    if (worker) {
      try { await worker.terminate(); } catch (e) { /* ignore */ }
    }
    throw err;
  }
}

/**
 * Detects whether the sheet is Kitchen Output or Bazar Inventory
 */
export function detectSheetType(text = '') {
  const lower = text.toLowerCase();
  let kitchenScore = 0;
  let bazarScore = 0;

  const kitchenKeywords = [
    'kitchen', 'output', 'leftover', 'thai soup', 'wonton', 'fry', 'shawarma',
    'meat box', 'pasta', 'chow mein', 'tenders', 'tehari', 'sizzling',
    'hall of fame', 'matha nosto', 'ghumonto', 'sleepy'
  ];

  const bazarKeywords = [
    'bazar', 'inventory', 'market', 'today\'s bill', 'previous due', 'remaining due',
    'petty cash', 'sell inventory', 'sales volume', 'cash after expense', 'mirpur',
    'daffodil', 'chicken', 'mojo', 'frutika', 'bread bun', 'launch', 'rent'
  ];

  kitchenKeywords.forEach((kw) => {
    if (lower.includes(kw)) kitchenScore += 1;
  });

  bazarKeywords.forEach((kw) => {
    if (lower.includes(kw)) bazarScore += 1;
  });

  return kitchenScore >= bazarScore ? 'kitchen_output' : 'bazar_inventory';
}

/**
 * Parses OCR lines into Kitchen Output & Leftovers structure
 */
export function parseKitchenOcrResult(ocrData) {
  const text = ocrData?.text || '';
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // Extract date
  const dateMatch = text.match(/(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/);
  const detectedDate = dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0];

  // Map 17 standard dishes
  const rows = STANDARD_KITCHEN_ITEMS.map((dishName) => {
    let quantity = '';
    let leftover = '';
    let notes = '';

    // Search for line containing or matching dish
    const dishLower = dishName.toLowerCase().replace(/[^a-z]/g, '');
    for (const line of lines) {
      const lineClean = line.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (lineClean.includes(dishLower) || dishLower.includes(lineClean.slice(0, 6))) {
        // Extract numbers in this line
        const numbers = line.match(/\b\d+\b/g);
        if (numbers && numbers.length >= 1) {
          quantity = numbers[0];
          if (numbers.length >= 2) {
            leftover = numbers[1];
          }
        }
        // Extract remaining text as notes
        const withoutNumbers = line.replace(new RegExp(dishName, 'i'), '').replace(/\b\d+\b/g, '').trim();
        if (withoutNumbers.length > 2) {
          notes = withoutNumbers;
        }
        break;
      }
    }

    return {
      id: `dish_${dishName.toLowerCase().replace(/\s+/g, '_')}`,
      item: dishName,
      quantity: quantity ? Number(quantity) : '',
      leftover: leftover ? Number(leftover) : '',
      notes: notes || '',
    };
  });

  // Check Hall of Fame
  let mathaNosto = '';
  let ghumonto = '';
  const mathaMatch = text.match(/matha\s*nosto[^\n:]*[:\-\s]+([A-Za-z\s]+)/i);
  if (mathaMatch) mathaNosto = mathaMatch[1].trim();

  const ghumontoMatch = text.match(/ghumonto[^\n:]*[:\-\s]+([A-Za-z\s]+)/i);
  if (ghumontoMatch) ghumonto = ghumontoMatch[1].trim();

  return {
    sheetType: 'kitchen_output',
    title: 'Daily Kitchen Output & Leftovers',
    date: detectedDate,
    shift: 'Full Day',
    recordedBy: '',
    rows,
    hallOfFame: {
      mathaNosto,
      ghumonto,
    },
    rawOcrText: text,
  };
}

/**
 * Parses OCR lines into Bazar Inventory & Sell structure
 */
export function parseBazarOcrResult(ocrData) {
  const text = ocrData?.text || '';
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  const dateMatch = text.match(/(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/);
  const detectedDate = dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0];

  const rows = STANDARD_BAZAR_ITEMS.map((marketItem) => {
    let qty = '';
    let todayBill = '';
    let prevDue = '';
    let paid = '';
    let notes = '';

    const itemLower = marketItem.toLowerCase().split(/[\s(/]/)[0];
    for (const line of lines) {
      if (line.toLowerCase().includes(itemLower)) {
        const numbers = line.match(/\b\d+(?:\.\d+)?\b/g);
        if (numbers && numbers.length >= 1) {
          todayBill = numbers[0];
          if (numbers.length >= 2) prevDue = numbers[1];
          if (numbers.length >= 3) paid = numbers[2];
        }
        break;
      }
    }

    const tBillNum = Number(todayBill) || 0;
    const pDueNum = Number(prevDue) || 0;
    const totalNum = tBillNum + pDueNum;
    const paidNum = Number(paid) || 0;
    const remDueNum = Math.max(0, totalNum - paidNum);

    return {
      id: `bazar_${marketItem.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      market: marketItem,
      qty: qty || '',
      todayBill: todayBill ? Number(todayBill) : '',
      prevDue: prevDue ? Number(prevDue) : '',
      total: totalNum > 0 ? totalNum : '',
      bill: todayBill ? Number(todayBill) : '',
      paid: paid ? Number(paid) : '',
      remainingDue: remDueNum > 0 ? remDueNum : '',
      notes: notes || '',
    };
  });

  // Extract Cash Details
  let previousDayCash = '';
  let pettyCash = '';
  const prevCashMatch = text.match(/previous\s*day\s*cash[^\d]*(\d+)/i);
  if (prevCashMatch) previousDayCash = Number(prevCashMatch[1]);

  const pettyCashMatch = text.match(/petty\s*cash[^\d]*(\d+)/i);
  if (pettyCashMatch) pettyCash = Number(pettyCashMatch[1]);

  // Extract Sell Inventory
  let cardSales = '';
  let bkashSales = '';
  let cashSales = '';

  const cardMatch = text.match(/card[^\d]*(\d+)/i);
  if (cardMatch) cardSales = Number(cardMatch[1]);

  const bkashMatch = text.match(/bkash[^\d]*(\d+)/i);
  if (bkashMatch) bkashSales = Number(bkashMatch[1]);

  const cashMatch = text.match(/cash[^\d]*(\d+)/i);
  if (cashMatch) cashSales = Number(cashMatch[1]);

  return {
    sheetType: 'bazar_inventory',
    title: 'Classio Bazar Inventory & Sell Sheet',
    date: detectedDate,
    rows,
    cashDetails: {
      previousDayCash: previousDayCash || '',
      pettyCash: pettyCash || '',
    },
    sellInventory: {
      card: cardSales || '',
      bkash: bkashSales || '',
      cash: cashSales || '',
    },
    rawOcrText: text,
  };
}

/**
 * Returns clean sample realistic data for Kitchen Output
 */
export function getSampleKitchenData() {
  const sampleValues = [
    { item: 'Thai Soup', quantity: 28, leftover: 2, notes: 'Hot & fresh batch' },
    { item: 'Wonton', quantity: 64, leftover: 4, notes: 'Golden fried crisp' },
    { item: 'Chicken Fry', quantity: 45, leftover: 3, notes: 'Standard spice blend' },
    { item: 'Burger', quantity: 82, leftover: 5, notes: 'Top student demand' },
    { item: 'Club Sandwich', quantity: 30, leftover: 1, notes: 'Lunch rush surge' },
    { item: 'Sub Sandwich', quantity: 25, leftover: 2, notes: 'Toasted buns' },
    { item: 'Chicken Shawarma', quantity: 70, leftover: 0, notes: 'Completely sold out!' },
    { item: 'Meat Box', quantity: 55, leftover: 2, notes: 'Cheesy loaded' },
    { item: 'Baked Pasta', quantity: 40, leftover: 1, notes: 'Oven baked fresh' },
    { item: 'Chicken Chow Mein', quantity: 38, leftover: 3, notes: 'Stir fry batch' },
    { item: 'Chicken Tenders', quantity: 22, leftover: 4, notes: 'Honey mustard dip' },
    { item: 'Chicken Tehari', quantity: 50, leftover: 0, notes: 'Signature lunch hit' },
    { item: 'Chicken Sizzling', quantity: 18, leftover: 1, notes: 'Sizzler platter' },
    { item: 'BBQ Chicken', quantity: 15, leftover: 2, notes: 'Smoky glaze' },
    { item: 'Masala Chicken', quantity: 12, leftover: 3, notes: 'Slow evening mover' },
    { item: 'Mexican Chicken', quantity: 10, leftover: 4, notes: 'Spicy salsa marinade' },
    { item: 'Chicken Wings', quantity: 35, leftover: 2, notes: 'Crispy skin' },
  ];

  const rows = sampleValues.map((s) => ({
    id: `dish_${s.item.toLowerCase().replace(/\s+/g, '_')}`,
    item: s.item,
    quantity: s.quantity,
    leftover: s.leftover,
    notes: s.notes,
  }));

  return {
    sheetType: 'kitchen_output',
    title: 'Daily Kitchen Output & Leftovers',
    date: new Date().toISOString().split('T')[0],
    shift: 'Full Day',
    recordedBy: 'Head Chef Kabir',
    rows,
    hallOfFame: {
      mathaNosto: 'Burger',
      ghumonto: 'Mexican Chicken',
    },
    rawOcrText: 'CLASSIO Daily Kitchen Output & Leftovers (Sample Demonstration Data)',
  };
}

/**
 * Returns clean sample realistic data for Bazar Inventory
 */
export function getSampleBazarData() {
  const sampleBazar = [
    { market: 'Daffodil Market', qty: '1 Lot', todayBill: 3450, prevDue: 0, paid: 3450, notes: 'Vegetables & spices' },
    { market: 'Tea / Coffee', qty: '2 Pkts', todayBill: 680, prevDue: 0, paid: 680, notes: 'Tea leaves & Nescafe' },
    { market: 'Chicken', qty: '22 Kg', todayBill: 4620, prevDue: 1200, paid: 4000, notes: 'Fresh broiler cuts' },
    { market: 'Coca-Cola', qty: '2 Crates', todayBill: 1200, prevDue: 500, paid: 1200, notes: 'Cold drinks restocking' },
    { market: 'Mojo', qty: '1 Crate', todayBill: 550, prevDue: 0, paid: 550, notes: 'Local beverage' },
    { market: 'Frutika', qty: '1 Crate', todayBill: 480, prevDue: 0, paid: 480, notes: 'Mango fruit juice' },
    { market: 'Tissue', qty: '10 Boxes', todayBill: 350, prevDue: 0, paid: 350, notes: 'Napkins & rolls' },
    { market: 'Water', qty: '4 Jars', todayBill: 240, prevDue: 0, paid: 240, notes: 'Filtered drinking water' },
    { market: 'Bread Bun', qty: '60 Pcs', todayBill: 900, prevDue: 300, paid: 1200, notes: 'Burger & sub buns' },
    { market: 'Launch (Staff Meal)', qty: '6 Staff', todayBill: 600, prevDue: 0, paid: 600, notes: 'Kitchen duty lunch' },
    { market: 'Rent', qty: 'Daily Prop', todayBill: 1000, prevDue: 0, paid: 1000, notes: 'Shop daily allocation' },
    { market: 'Others Bill', qty: 'Various', todayBill: 450, prevDue: 0, paid: 450, notes: 'Cleaning & detergent' },
    { market: 'Others', qty: 'Fuel/Gas', todayBill: 300, prevDue: 0, paid: 300, notes: 'LPG top-up' },
    { market: 'Cash Received', qty: 'Owner Inflow', todayBill: 0, prevDue: 0, paid: 0, notes: 'Direct drawer cash' },
  ];

  const rows = sampleBazar.map((item) => {
    const total = (Number(item.todayBill) || 0) + (Number(item.prevDue) || 0);
    const paid = Number(item.paid) || 0;
    const remainingDue = Math.max(0, total - paid);
    return {
      id: `bazar_${item.market.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      market: item.market,
      qty: item.qty,
      todayBill: item.todayBill,
      prevDue: item.prevDue,
      total,
      bill: item.todayBill,
      paid,
      remainingDue,
      notes: item.notes,
    };
  });

  return {
    sheetType: 'bazar_inventory',
    title: 'Classio Bazar Inventory & Sell Sheet',
    date: new Date().toISOString().split('T')[0],
    rows,
    cashDetails: {
      previousDayCash: 2500,
      pettyCash: 1000,
    },
    sellInventory: {
      card: 3200,
      bkash: 8450,
      cash: 14600,
    },
    rawOcrText: 'CLASSIO BAZAR INVENTORY & SELL INVENTORY (Sample Demonstration Data)',
  };
}
