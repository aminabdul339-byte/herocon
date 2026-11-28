const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('desktop and mobile personal navigation explicitly target the page top',()=>{
 const header=fs.readFileSync('components/Header.tsx','utf8'),page=fs.readFileSync('app/shop-for-yourself/page.tsx','utf8');
 assert.match(header,/const shopHref="\/shop-for-yourself#shop-top"/);
 assert.equal((header.match(/<a key=\{url\} href=\{shopHref\}/g)||[]).length,2);
 assert.match(page,/<main id="shop-top"/);
});
test('category links and pagination still target the product grid',()=>{
 const shop=fs.readFileSync('components/ShopForYourself.tsx','utf8');
 assert.match(shop,/q\.toString\(\)\+"#browse-finds"/);
 assert.match(shop,/id="browse-finds"/);
});
