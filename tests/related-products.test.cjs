const test=require('node:test'),assert=require('node:assert/strict');
const {rankRelated,recommendationKind}=require('../lib/related-products.ts');
const row=(id,title,category='Clothing',extra={})=>({id,title,category,image:'https://example.test/'+id+'.jpg',url:'https://example.test/'+id,...extra});
test('jackets only, similar styles ranked first, no duplicate or unrelated padding',()=>{
 const target=row('a','Women’s Hooded Fleece Jacket');
 const items=[row('trouser','Women’s Fleece Trousers'),row('shirt','Women’s Long-Sleeve Shirt'),row('jacket','Women’s Hooded Fleece Jacket'),row('other','Women’s Denim Jacket'),row('dupe','Women’s Hooded Fleece Jacket','Clothing',{image:target.image}),row('self','Women’s Jacket','Clothing',{url:target.url}),row('hoodie','Women’s Hooded Sweatshirt')];
 assert.deepEqual(rankRelated(target,items,4).map(x=>x.id),['jacket','other']);
});
test('compound names distinguish denim jacket, trousers, dress and padded tops',()=>{
 for(const [name,type] of [['Denim Shirt Jacket','jacket'],['Soft-shell jacket pants straight-leg work pants','trousers'],['Ribbed Knit Dress','dress'],['Women’s Bra Vest with Padded Bra','vest-top'],['Wide-Leg Jeans','jeans'],['Women’s Pleated Mini Skirt','skirt'],['Hooded fleece jacket','jacket']])assert.equal(recommendationKind(name,'Clothing'),type,name);
});
test('other catalogue categories match specific product types and never cross categories',()=>{
 for(const [category,primary,similar,unrelated] of [['Jewellery','Gold Ring','Silver Ring','Gold Earrings'],['Bags','Crossbody Bag','Canvas Crossbody Bag','Backpack'],['Shoes','Leather Boots','Ankle Boots','Trainers'],['Modest Fashion','Black Open Abaya','Embroidered Abaya','Hijab'],['Home & Decor','Ceramic Vase','Glass Vase','Ceramic Ornament'],['Outerwear','Hooded Jacket','Fleece Jacket','Padded Gilet']]){
  const a=row('a',primary,category),b=row('b',similar,category),c=row('c',unrelated,category);
  assert.deepEqual(rankRelated(a,[c,b,row('d',primary,'Other')],8).map(x=>x.id),['b'],category);
 }
});
test('real Cocoa catalogue: men, women and unisex jackets get four jacket alternatives',()=>{
 const cocoa=require('../data/shop-personal-cocoa.json');
 const all=cocoa.map(p=>({...row(p.id,p.name,p.category),gender:p.gender}));
 for(const p of all.filter(x=>recommendationKind(x.title,x.category)==='jacket')){
  const pool=all.filter(x=>x.gender===p.gender||x.gender==='unisex'||p.gender==='unisex');
  const found=rankRelated(p,pool,4);assert.equal(found.length,4,p.title);
  assert.ok(found.every(x=>recommendationKind(x.title,x.category)==='jacket'),p.title);
 }
});
