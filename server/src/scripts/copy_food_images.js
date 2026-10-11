const fs = require('fs');
const path = require('path');

const brainDir = 'C:\\Users\\DFIT\\.gemini\\antigravity-ide\\brain\\4b81044d-3492-430d-822b-1373f01fdbce';
const targetDir = path.resolve(__dirname, '../../../client/public/images/dishes');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const mapping = [
  { prefix: 'classio_thai_soup', filename: 'classio-thai-soup' },
  { prefix: 'classio_wonton', filename: 'classio-wonton' },
  { prefix: 'classio_chicken_fry', filename: 'classio-chicken-fry' },
  { prefix: 'classio_burger', filename: 'classio-burger' },
  { prefix: 'classio_club_sandwich', filename: 'classio-club-sandwich' },
  { prefix: 'classio_sub_sandwich', filename: 'classio-sub-sandwich' },
  { prefix: 'classio_chicken_shawarma', filename: 'classio-chicken-shawarma' },
  { prefix: 'classio_meat_box', filename: 'classio-meat-box' },
  { prefix: 'classio_baked_pasta', filename: 'classio-baked-pasta' },
  { prefix: 'classio_chicken_chow_mein', filename: 'classio-chicken-chow-mein' },
  { prefix: 'classio_chicken_tenders', filename: 'classio-chicken-tenders' },
  { prefix: 'classio_chicken_tehari', filename: 'classio-chicken-tehari' },
  { prefix: 'classio_chicken_sizzling', filename: 'classio-chicken-sizzling' },
  // Temporary fallbacks for 14-17 until quota reset:
  { fallbackFrom: 'classio_chicken_sizzling', filename: 'classio-bbq-chicken' },
  { fallbackFrom: 'classio_chicken_tehari', filename: 'classio-masala-chicken' },
  { fallbackFrom: 'classio_chicken_fry', filename: 'classio-mexican-chicken' },
  { fallbackFrom: 'classio_chicken_tenders', filename: 'classio-chicken-wings' }
];

const brainFiles = fs.readdirSync(brainDir);

for (const item of mapping) {
  let sourceFile = null;
  if (item.prefix) {
    sourceFile = brainFiles.find(f => f.startsWith(item.prefix) && f.endsWith('.jpg'));
  } else if (item.fallbackFrom) {
    sourceFile = brainFiles.find(f => f.startsWith(item.fallbackFrom) && f.endsWith('.jpg'));
  }

  if (sourceFile) {
    const srcPath = path.join(brainDir, sourceFile);
    // write as .webp and .jpg
    fs.copyFileSync(srcPath, path.join(targetDir, `${item.filename}.webp`));
    fs.copyFileSync(srcPath, path.join(targetDir, `${item.filename}.jpg`));
    console.log(`Copied ${sourceFile} -> ${item.filename}.webp / .jpg`);
  } else {
    console.warn(`Source file not found for ${item.filename}`);
  }
}

console.log('Finished copying food images.');
