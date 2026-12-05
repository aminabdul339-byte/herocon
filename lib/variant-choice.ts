export type VariantChoice={key:string;label:string;image?:string|null;available:boolean;attributes:{name:string;value:string}[]};
export const optionName=(name:string)=>{
 const n=name.trim();
 if(/^(colou?r|colou?r classification|颜色|顏色|色号)$/i.test(n))return "Colour";
 if(/^(ring size|ring sizes|戒指尺寸|戒指尺码)$/i.test(n))return "Ring size";
 if(/^(size|sizes|shoe size|尺码|尺寸|tamaño)$/i.test(n))return "Size";
 if(/^(style|款式)$/i.test(n))return "Style";
 return n;
};
export function choiceAttributes(row:VariantChoice){
 const attrs=new Map<string,string>();
 for(const a of row.attributes){if(a.name.trim()&&a.value.trim())attrs.set(optionName(a.name),a.value.trim());}
 if(!attrs.size)attrs.set("Option",row.label||row.key);
 return attrs;
}
export const isSizeGroup=(name:string)=>/\bsize\b/i.test(name);
const rank=(n:string)=>n==="Colour"?0:n==="Style"?1:isSizeGroup(n)?3:2;
export function compactOptionLabel(name:string,value:string){
 const v=value.trim();
 if(isSizeGroup(name)){
  const number=v.match(/^(?:size\s*)?(\d+(?:\.\d+)?)\s+(?:finger circumference|ring circumference)/i);
  if(number)return number[1];
  const simple=v.match(/^(?:size\s*)?(XXXS|XXS|XS|S|M|L|XL|XXL|XXXL|\d+XL|\d+(?:\.\d+)?)$/i);
  if(simple)return simple[1].toUpperCase();
 }
 const carat=v.match(/\b(\d+(?:\.\d+)?)\s*[- ]?carats?\b/i);
 if(carat&&/\bring\b/i.test(v))return carat[1]+" carat";
 const minutes=v.match(/\b(\d+)\s*[- ]?minutes?\b/i);
 if(minutes&&/\bring\b/i.test(v))return minutes[1]+" minute";
 return v;
}
export function variantPhoto(rows:VariantChoice[],active?:VariantChoice):string|undefined{
 if(!active)return;
 if(active.image)return active.image;
 const attrs=[...choiceAttributes(active)].filter(([name])=>!isSizeGroup(name));
 if(!attrs.length)return;
 const photos=[...new Set(rows.filter(row=>attrs.every(([name,value])=>choiceAttributes(row).get(name)===value)).map(row=>row.image).filter((v):v is string=>Boolean(v)))];
 return photos.length===1?photos[0]:undefined;
}
// Order sizes by their meaning, not alphabetical spelling. Never change the SKU value.
function sizeOrder(value:string):{kind:number;first:number;last:number;system:string}{
 const v=value.normalize("NFKC").trim().toUpperCase().replace(/^(?:SIZE\s*:?\s*)/,"");
 const token=v.match(/^(?:(?:\d+X|X+)S|S|M|L|(?:\d+X|X+)L)(?=$|[\s(/,–—-])/);
 if(token){
  const s=token[0];
  const count=(x:string)=>/^\d+X/.test(x)?Number.parseInt(x,10):x.split("X").length-1;
  const rank=s==="S"?0:s==="M"?1:s==="L"?2:s.endsWith("S")?-count(s):2+count(s);
  return {kind:0,first:rank,last:rank,system:""};
 }
 const n=v.match(/^(?:(EU|UK|US|CN|JP|AU)\s*)?(\d+(?:\.\d+)?)(?:\s*[-–—/]\s*(\d+(?:\.\d+)?))?(?=$|[\sA-Z([/])/);
 if(n)return {kind:1,first:Number(n[2]),last:Number(n[3]??n[2]),system:n[1]||""};
 if(/^(?:ONE SIZE|ONESIZE|FREE SIZE|OS|O\/S|STANDARD|均码|均碼)$/.test(v))return {kind:3,first:0,last:0,system:""};
 return {kind:2,first:0,last:0,system:""};
}
export function compareSizes(a:string,b:string):number{
 const x=sizeOrder(a),y=sizeOrder(b);
 return x.kind-y.kind||(x.kind===1?x.system.localeCompare(y.system):0)||x.first-y.first||x.last-y.last||a.localeCompare(b,"en",{numeric:true,sensitivity:"base"});
}
export function variantGroups(rows:VariantChoice[],active?:VariantChoice){
 const prepared=rows.map(row=>({row,attrs:choiceAttributes(row)}));
 const selected=active?choiceAttributes(active):new Map<string,string>();
 const names=[...new Set(prepared.flatMap(p=>[...p.attrs.keys()]))].sort((a,b)=>rank(a)-rank(b));
 return names.map((name,index)=>{
  const previous=names.slice(0,index);
  const values=[...new Set(prepared.map(p=>p.attrs.get(name)).filter((v):v is string=>Boolean(v)))];
  const sizeGroup=isSizeGroup(name);
  if(sizeGroup)values.sort(compareSizes);
  const displayName=name==="Colour"&&values.some(v=>/\b(?:carat|minute)[s]?\b/i.test(v))&&values.every(v=>/\bring\b/i.test(v))?"Stone option":name;
  const shortLabels=values.map(v=>compactOptionLabel(name,v));
  return {name:displayName,selected:selected.get(name),options:values.map((value,index)=>{
   const matches=prepared.filter(p=>p.attrs.get(name)===value);
   const eligible=matches.filter(p=>p.row.available&&previous.every(n=>!selected.has(n)||p.attrs.get(n)===selected.get(n)));
   const score=(p:typeof prepared[number])=>names.slice(index+1).reduce((s,n)=>s+(selected.has(n)&&selected.get(n)===p.attrs.get(n)?1:0),0);
   const best=eligible.find(p=>p.row.key===active?.key)||[...eligible].sort((a,b)=>score(b)-score(a))[0];
   const image=best?variantPhoto(rows,best.row):undefined;
   const short=shortLabels[index];
   const label=shortLabels.filter(x=>x===short).length===1?short:value;
   return {value,label,target:best?.row.key,image};
  })};
 });
}

export type RecordedMoney={amount:number;currency:"CNY"|"GBP"};
export type PricedChoice=VariantChoice&{priceCNY?:number|null;priceGBP?:number|null;upstreamSkuId?:string};
export function recordedMoney(cny:unknown,gbp:unknown):RecordedMoney|undefined{
 if(typeof cny==="number"&&Number.isFinite(cny)&&cny>=0)return {amount:cny,currency:"CNY"};
 if(typeof gbp==="number"&&Number.isFinite(gbp)&&gbp>=0)return {amount:gbp,currency:"GBP"};
}
const normalizeValue=(value:string)=>value.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
export function exactChoicePrice(rows:PricedChoice[],active:VariantChoice|undefined,sku?:string):RecordedMoney|undefined{
 if(!active)return;
 const direct=sku?rows.filter(row=>row.key===sku||row.upstreamSkuId===sku):[];
 const attrs=choiceAttributes(active);
 const candidates=direct.length?direct:rows.filter(row=>{
  const other=choiceAttributes(row);
  return attrs.size===other.size&&[...attrs].every(([name,value])=>other.has(name)&&normalizeValue(other.get(name)!)===normalizeValue(value));
 });
 if(!candidates.length)return;
 const prices=candidates.map(row=>recordedMoney(row.priceCNY,row.priceGBP));
 const first=prices[0];
 // Multiple records must all agree. Never use another size's or colour's price.
 return first&&prices.every(price=>price?.amount===first.amount&&price.currency===first.currency)?first:undefined;
}
