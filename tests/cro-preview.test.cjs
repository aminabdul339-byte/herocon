const test=require("node:test"),assert=require("node:assert/strict");
const {analyticsEvent,validEventKind}=require("../lib/analytics-model.ts");
const {personalCardTitle}=require("../lib/cro-display-title.ts");
const id="a1234567-1234-4123-8123-123456789abc",session="b1234567-1234-4123-8123-123456789abc";
test("conversion event allowlist and privacy-safe paths",()=>{
 const e={id,session,source:"Direct",path:"/",kind:"home_business"};
 assert.equal(analyticsEvent(e).kind,"home_business");
 assert.equal(analyticsEvent({...e,kind:"agent_click"}),null);
 assert.equal(analyticsEvent({...e,path:"/search?q=private",kind:"catalogue_search"}),null);
 assert.equal(analyticsEvent({...e,path:"/account",kind:"view"}),null);
 assert.equal(analyticsEvent({...e,path:"/product/abc-123",kind:"marketplace_click",url:"https://example.com"}).url,undefined);
 assert.equal(validEventKind("agent_click","/shop-for-yourself/abc"),true);
 assert.equal(validEventKind("unrecognised","/"),false);
 assert.equal(analyticsEvent({...e,kind:"heartbeat"}).kind,"heartbeat");
});
test("display titles preserve source-specific labels",()=>{
 assert.equal(personalCardTitle("Long source title","zaba-972440775208"),"Soft V-Neck Knit Top");
 assert.equal(personalCardTitle("Coach women's handbag - check store for more"),"Coach women's handbag");
 assert.equal(personalCardTitle("Velvet Wide-Leg Trousers & Hooded Sweatshirt","zaba-859016463823"),"Velvet Hoodie & Wide-Leg Trousers");
});
