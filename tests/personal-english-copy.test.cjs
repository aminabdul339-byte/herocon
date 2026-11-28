const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const copy=require('../data/personal-english-copy.json'),newRows=require('../data/shop-personal-sugargoo.json'),overlays=require('../data/personal-collected-enrichment.json');
const han=/\p{Script=Han}/u;
test('every imported Chinese title has English copy with model references preserved',()=>{
 for(const p of newRows){if(han.test(p.name)){const title=copy.titles[p.id];assert.ok(title&&!han.test(title),p.name);for(const code of p.name.match(/\d{7,}/g)||[])assert.ok(title.includes(code));}}
 assert.equal(Object.keys(copy.titles).length,41);
});
test('all Chinese option labels and seller names have English display translations',()=>{
 for(const p of [...newRows,...Object.values(overlays)]){const d=p.collectedDetails;for(const v of [d.sellerName,...d.options.flatMap(g=>[g.name,...g.options.map(o=>o.name)])]){if(han.test(v))assert.ok(copy.terms[v]&&!han.test(copy.terms[v]),v);}}
});
test('screenshot jeans and pale blue option are translated, with original source data retained',()=>{
 const p=newRows.find(p=>p.id==='sg-taobao-68f1f693d1d4e15018d86f5b');assert.ok(han.test(p.originalTitle));assert.equal(copy.titles[p.id],'TRF High-Waisted Relaxed Wide-Leg Jeans 6045022 400');assert.equal(copy.terms['淡蓝色(有原标牌)'],'Pale blue (original tag listed)');
 const source=fs.readFileSync('lib/personal-shop.ts','utf8');assert.match(source,/collectedDetails:displayCollectedDetails/);assert.match(source,/name:translatedTitles\[p.id\]/);
});
