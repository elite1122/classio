const fs = require('fs');
const path = require('path');

const imgMap = {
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

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [id, img] of Object.entries(imgMap)) {
    const pattern = new RegExp("(\\{\\s*id:\\s*'" + id + "',[^}]*?)(description:)");
    if (pattern.test(content) && !content.includes(img)) {
      content = content.replace(pattern, "$1imageUrl: '" + img + "', $2");
    }
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated ' + filePath);
}

updateFile(path.resolve(__dirname, 'seed.js'));
updateFile(path.resolve(__dirname, '../../../client/src/services/menuService.js'));
