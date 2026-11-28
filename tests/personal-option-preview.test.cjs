const test=require('node:test'),assert=require('node:assert/strict');
const {personalOptionRows}=require('../lib/personal-option-preview.ts');
const rows=require('../data/shop-personal-sugargoo.json');
test('all imported products have preview options without fabricated seller SKU or stock',()=>{
 for(const p of rows){
  const groups=p.collectedDetails.options;const result=personalOptionRows(groups);
  assert.equal(result.length,groups.reduce((n,g)=>n*g.options.filter(o=>!o.disabled&&o.name.trim()).length,1));
  assert.equal(new Set(result.map(r=>r.key)).size,result.length);
  for(const r of result){assert.ok(r.label);assert.equal(r.attributes.length,groups.length);assert.ok(!('skuCode' in r)&&!('stock' in r)&&!('price' in r));}
 }
});
test('culottes use 24 possible colour-size combinations with matching colour photos',()=>{
 const p=rows.find(p=>p.originalTitle.includes('1165240'));
 const a=personalOptionRows(p.collectedDetails.options);
 assert.equal(a.length,24);assert.equal(a[0].label,'black / XS');assert.equal(a[0].image,p.collectedDetails.options[0].options[0].image);
 assert.equal(a[23].label,'stripes / L');
});
test('disabled options are not offered',()=>{assert.deepEqual(personalOptionRows([{name:'size',options:[{name:'S',image:null,disabled:true}]}]),[]);});
