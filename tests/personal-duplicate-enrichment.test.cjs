const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const legacy=require('../data/shop-personal-merged.json'),added=require('../data/shop-personal-sugargoo.json'),overlay=require('../data/personal-collected-enrichment.json');
test('matching records enrich existing IDs without publishing a second listing',()=>{
 assert.equal(Object.keys(overlay).length,18);
 const key=s=>s.match(/O1CN[0-9A-Za-z]+/)?.[0];
 for(const [id,p] of Object.entries(overlay)){const o=legacy.find(x=>x.id===id);assert.ok(o);assert.equal(o.originalUrl,p.originalUrl);assert.ok(p.collectedDetails.options.length);assert.ok([...p.collectedDetails.images,...p.collectedDetails.detailImages].some(u=>key(u)===key(o.imageUrl)));assert.ok(!added.some(x=>x.originalUrl===o.originalUrl));}
 assert.ok(!overlay['zaba-780728891105']);
});
test('requested sentence removed and recorded options remain checkout-disabled if no verified supplier SKU matrix',()=>{
 const c=fs.readFileSync('components/ProductExperience.tsx','utf8');assert.doesNotMatch(c,/Seller-listed options\. Combination availability/);assert.match(c,/browseOnly=displayOnly\|\|previewOnly/);assert.match(c,/if\(browseOnly&&buyNow\)/);
});
