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
