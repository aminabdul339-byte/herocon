const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),ts=require("typescript"),Module=require("node:module");
const file=require("node:path").resolve(__dirname,"../lib/variant-choice.ts");
const m=new Module(file,module);m._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
const {variantGroups}=m.exports;
const row=(key,colour,size,available=true)=>({key,label:key,available,image:"https://example.com/"+colour,attributes:[{name:"Color",value:colour},{name:"Size",value:size}]});
const rows=[row("a","Black","S"),row("b","Black","M",false),row("c","Rose","M"),row("d","Rose","L")];
test("groups keep exact available SKU combinations and switch colour to a compatible size",()=>{
 const [colour,size]=variantGroups(rows,rows[0]);
 assert.equal(colour.name,"Colour");assert.equal(colour.options.find(o=>o.value==="Rose").target,"c");
 assert.equal(size.options.find(o=>o.value==="M").target,undefined);
 assert.equal(size.options.find(o=>o.value==="S").target,"a");
});
test("size options update when colour changes",()=>{
 const size=variantGroups(rows,rows[2])[1];
 assert.equal(size.options.find(o=>o.value==="L").target,"d");assert.equal(size.options.find(o=>o.value==="S").target,undefined);
});
test("unstructured supplier options retain their exact labels",()=>{
 const [g]=variantGroups([{key:"1",label:"Design A",available:true,attributes:[]}]);
 assert.equal(g.name,"Option");assert.equal(g.options[0].target,"1");
});

const {compactOptionLabel,variantPhoto}=m.exports;
test("ring sizes and stone labels are compact while retaining the original",()=>{
 assert.equal(compactOptionLabel("Ring size","Size 8 finger circumference [48-49mm]"),"8");
 assert.equal(compactOptionLabel("Colour","Brilliant Nebula 2-carat diamond ring comes with a counter gift box"),"2 carat");
 const groups=variantGroups([{key:"1",label:"Ring",available:true,attributes:[{name:"Ring size",value:"Size 8 finger circumference [48-49mm]"}]}]);
 assert.equal(groups[0].options[0].value,"Size 8 finger circumference [48-49mm]");
 assert.equal(groups[0].options[0].label,"8");
});
test("missing size photo uses only a uniquely matching design photo",()=>{
 const variants=[row("a","Black","S"),{...row("b","Black","M"),image:undefined},row("c","Rose","M")];
 assert.equal(variantPhoto(variants,variants[1]),variants[0].image);
 assert.equal(variantPhoto([variants[1],variants[2]],variants[1]),undefined);
});
test("one standard option remains selectable",()=>{
 const only={key:"standard",label:"Standard",available:true,attributes:[]};
 assert.equal(variantGroups([only],only)[0].options[0].target,"standard");
});

const {recordedMoney,exactChoicePrice}=m.exports;
test("selected exact sizes use different recorded prices",()=>{
 const small={...row("s","Black","S"),priceCNY:50};
 const large={...row("l","Black","L"),priceCNY:65};
 assert.deepEqual(exactChoicePrice([small,large],small),{amount:50,currency:"CNY"});
 assert.deepEqual(exactChoicePrice([small,large],large),{amount:65,currency:"CNY"});
 assert.equal(exactChoicePrice([small,large],row("m","Black","M")),undefined);
});
test("recorded preview option may use exact saved variant, never a neighbouring size",()=>{
 const saved={...row("sku","Rose","M"),priceGBP:12.5};
 assert.deepEqual(exactChoicePrice([saved],row("preview","Rose","M")),{amount:12.5,currency:"GBP"});
 assert.equal(exactChoicePrice([saved],row("preview","Rose","L")),undefined);
 assert.equal(exactChoicePrice([saved,{...saved,key:"other",priceGBP:15}],row("preview","Rose","M")),undefined);
});
test("same recorded price is legitimate and zero is retained",()=>{
 const sizes=[{...row("a","Black","S"),priceCNY:20},{...row("b","Black","M"),priceCNY:20}];
 assert.deepEqual(exactChoicePrice(sizes,sizes[0]),exactChoicePrice(sizes,sizes[1]));
 assert.deepEqual(recordedMoney(0,null),{amount:0,currency:"CNY"});
 assert.equal(recordedMoney(null,null),undefined);
});
