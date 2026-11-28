const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const raw=require('../data/shop-personal-sugargoo.json'),overlay=require('../data/personal-collected-enrichment.json'),recovery=require('../data/personal-detail-photo-recovery.json');
test('all 334 SugarGoo-enriched records now have saved seller detail images',()=>{
 const rows=[...raw,...Object.entries(overlay).map(([id,p])=>({...p,id}))];
 assert.equal(rows.length,334);for(const p of rows){const r=recovery[p.id];assert.ok(p.collectedDetails.detailImages.length||(r?.originalUrl===p.originalUrl&&r.images.length),p.id);}
 assert.equal(Object.keys(recovery).length,4);assert.equal(Object.values(recovery).reduce((s,r)=>s+r.images.length,0),34);
});
test('personal pages merge detail sources rather than replacing captured photos with empty arrays',()=>{
 const p=fs.readFileSync('app/shop-for-yourself/[id]/page.tsx','utf8'),c=fs.readFileSync('components/ProductExperience.tsx','utf8');
 assert.match(p,/detailImages:\[\.\.\.new Set\(\[\.\.\.\(collected\?\.detailImages\|\|\[\]\)/);
 assert.match(c,/customProductPath\?\.startsWith\("\/shop-for-yourself\/"\)\?\[\.\.\.\(product.detailImages\|\|\[\]\)/);
});
