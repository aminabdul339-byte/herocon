const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {analyticsPath,analyticsEvent,deviceClass,isAutomated,trafficSource}=require('../lib/analytics-model.ts');
const id='12345678-1234-4234-8234-123456789abc';
test('only public catalogue paths; no query strings, private account paths or arbitrary data',()=>{
 for(const p of ['/','/shop-for-yourself/sg-taobao-123','/product/a_1','/find-product'])assert.equal(analyticsPath(p),p);
 for(const p of ['/account','/owner/analytics','/orders','/api/foo','/search?q=private','//example.com','/product/x?secret=y'])assert.equal(analyticsPath(p),null);
 const e=analyticsEvent({id,session:id,path:'/product/example',kind:'view',source:'Direct',email:'not stored',ip:'not stored'});
 assert.deepEqual(Object.keys(e).sort(),['id','kind','path','session_id','source']);assert.equal(analyticsEvent({...e,session:id,path:'/account'}),null);
});
test('coarse device and traffic categorisation',()=>{assert.equal(deviceClass('Mozilla iPhone Mobile'),'Mobile');assert.equal(deviceClass('Mozilla iPad'),'Tablet');assert.equal(isAutomated('Googlebot'),true);assert.equal(trafficSource('https://www.google.co.uk/search?q=private','herocon.store'),'Search');assert.equal(trafficSource('https://instagram.com/a','herocon.store'),'Social');assert.equal(trafficSource('https://herocon.store/a','herocon.store'),'Direct');});
test('owner page and API enforce verified identity; client explicitly requires consent and excludes admin paths',()=>{
 const page=fs.readFileSync('app/owner/analytics/page.tsx','utf8'),api=fs.readFileSync('app/api/owner/analytics/route.ts','utf8'),client=fs.readFileSync('components/VisitorAnalytics.tsx','utf8'),layout=fs.readFileSync('app/layout.tsx','utf8');
 assert.match(page,/isOwnerPremiumCustomer\(await currentCustomer\(\)\)/);assert.match(api,/isOwnerPremiumCustomer\(await currentCustomer\(\)\)/);assert.match(api,/private, no-store/);assert.match(client,/readAnalyticsChoice\(\)!=="yes"/);assert.match(client,/visibilityState!=="visible"/);assert.match(layout,/<VisitorAnalytics\s*\/>/);assert.doesNotMatch(layout,/<Analytics\s*\/>/);
});
