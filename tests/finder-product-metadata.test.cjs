const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),path=require('node:path');
const cache=new Map();
function load(file){const f=path.resolve(file);if(cache.has(f))return cache.get(f).exports;const m={exports:{}};cache.set(f,m);const code=ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('module','exports','require',code)(m,m.exports,n=>n.startsWith('.')?load(path.resolve(path.dirname(f),n+'.ts')):require(n));return m.exports;}
const {finderProductMetadata,isFinderProduct}=load('lib/finder-product-metadata.ts');
const {conciseProductTitle}=load('lib/product-title.ts');
const {productSearchScore}=load('lib/product-search.ts');
const raw="Ln264 Fashionable Versatile Women's Printed Robe, Loose Batwing Sleeves, Large Hem Cardigan with Headscarf for Commuting and Outerwear";
const make=(title,extra={})=>({title,originalTitle:title,discoverySource:'customer-link-search',sourceBatch:'hiobuy-customer-discovery',...extra});
test('the actual user-reviewed abaya keeps its identity, original source title, image and price; card and search use corrected wording',()=>{
 const p=make(raw,{doppelProductId:'link-c9dd3b4789dc12361d20fd030701',category:'Tops',auditedTitle:'Black Graphic Cardigan',priceGBP:11.33,imageUrl:'https://example.test/image.jpg'});
 const x=finderProductMetadata(p);assert.equal(x.category,'Modest Fashion');assert.equal(conciseProductTitle(x),'Black Botanical-Print Open Abaya');assert.equal(x.originalTitle,raw);assert.equal(x.priceGBP,p.priceGBP);assert.equal(x.imageUrl,p.imageUrl);assert.ok(productSearchScore(x,'abaya')>0);
});
test('future product details classify full-length modest robe with headscarf, not normal knit cardigans or bathrobes',()=>{
 const x=finderProductMetadata(make(raw));assert.equal(x.category,'Modest Fashion');assert.match(x.displayTitle,/Abaya/);
 assert.equal(finderProductMetadata(make('Black knitted cardigan')).category,'Tops');
 assert.notEqual(finderProductMetadata(make('Spa bathrobe with headscarf')).category,'Modest Fashion');
 assert.equal(finderProductMetadata(make('Embroidered abaya')).category,'Modest Fashion');
});
test('structured primary-product evidence takes priority; preserve original text and do not trust search keyword',()=>{
 const x=finderProductMetadata(make('Decorative luxury gift', {sourceSpecs:[{name:'Product type',value:'Phone case'}]}));assert.equal(x.category,'Electronics & Tech');assert.match(x.displayTitle,/phone case/i);assert.equal(x.originalTitle,'Decorative luxury gift');
 assert.equal(finderProductMetadata(make('Shoe storage rack')).category,'Storage & Organisation');
 assert.equal(isFinderProduct(make('Bouquet',{sourceBatch:'supplier-import'})),false);
});
test('keyword/image results converge on detail, link on parse, only business store is written, personal catalogue remains independent',()=>{
 const route=fs.readFileSync('app/api/hiobuy/discovery/route.ts','utf8'),lookup=fs.readFileSync('app/api/buckydrop/lookup/route.ts','utf8'),store=fs.readFileSync('lib/discovered-products.ts','utf8'),personal=fs.readFileSync('lib/personal-shop.ts','utf8'),client=fs.readFileSync('components/HiobuyDiscovery.tsx','utf8'),search=fs.readFileSync('app/search/page.tsx','utf8');
 assert.match(route,/endpoint==="parse"\|\|endpoint==="detail"/);assert.match(client,/action:"detail",channel:p.channel,id:p.id/);assert.match(route,/sourceSpecs:selected.sourceSpecs/);assert.match(lookup,/sourceSpecs:product.productProps/);assert.match(store,/isFinderProduct\(record\)\?finderProductMetadata\(record\)/);assert.doesNotMatch(personal,/getDiscoveredProducts|saveSupplierDiscovery/);assert.match(search,/discoverySource:p.discoverySource/);
});
