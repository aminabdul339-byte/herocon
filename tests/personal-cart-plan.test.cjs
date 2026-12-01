const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {planningCartRows}=require('../lib/personal-cart-plan.ts');
const {personalOptionRows}=require('../lib/personal-option-preview.ts');
const {personalDisplayLink}=require('../lib/personal-display-link.ts');
const {normalizeMarketplaceLink}=require('../lib/marketplace-links.ts');
const rows=[...require('../data/shop-personal-sugargoo.json'),...require('../data/shop-personal-cocoa.json')];
const base=p=>({productId:p.id,productPath:'/shop-for-yourself/'+p.id,title:p.name,image:p.imageUrl,marketplaceUrl:p.originalUrl});
test('all newly collected records can be saved with real option labels, default quantity and estimated price without an invented SKU',()=>{
 for(const p of rows){const options=personalOptionRows(p.collectedDetails.options);assert.ok(options.length,p.id);const cart=planningCartRows(base(p),options,{},options[0],12.34);assert.equal(cart.length,1);assert.equal(cart[0].quantity,1);assert.equal(cart[0].planningOnly,true);assert.equal(cart[0].skuCode,undefined);assert.equal(cart[0].unitPrice,12.34);assert.equal(cart[0].marketplaceUrl,p.originalUrl);assert.equal(personalDisplayLink(p.originalUrl),p.originalUrl);assert.equal(normalizeMarketplaceLink(p.originalUrl),null);}
});
test('multiple chosen colours and sizes retain quantities and stable distinct keys',()=>{
 const p=rows.find(p=>personalOptionRows(p.collectedDetails.options).length>=3),opts=personalOptionRows(p.collectedDetails.options);
 const cart=planningCartRows(base(p),opts,{[opts[0].key]:2,[opts[2].key]:3},opts[1],null);
 assert.deepEqual(cart.map(x=>x.quantity),[2,3]);assert.equal(new Set(cart.map(x=>x.key)).size,2);assert.ok(cart.every(x=>x.variant&&x.unitPrice===null&&x.domesticFreightCny===null));
 assert.equal(planningCartRows(base(p),opts,{},opts[2],10)[0].key,cart[1].key);
});
test('planning cart is available but excludes unverified options from payment and supplier checks',()=>{
 const p=fs.readFileSync('components/ProductExperience.tsx','utf8'),cart=fs.readFileSync('app/cart/page.tsx','utf8'),owner=fs.readFileSync('components/OwnerTestCheckout.tsx','utf8');
 assert.match(p,/if\(browseOnly&&buyNow\)/);assert.match(p,/rows=planningCartRows/);assert.doesNotMatch(p,/disabled=\{outOfStock\|\|browseOnly\}/);
 assert.match(cart,/!i.planningOnly&&!validFreight/);assert.match(cart,/payment=!hasPlanning/);assert.match(cart,/selectedLines>0&&!hasPlanning/);assert.match(owner,/if\(rows.some\(r=>r.item.planningOnly\)\)return null/);
});
