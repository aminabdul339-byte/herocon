import type {Product} from "./types";
import {classifyProduct,isModestFashion,type PrimaryCategory} from "./product-taxonomy";
import {titleFromDetails} from "./detail-title";
import {withoutEmoji} from "./emoji-free";

export const isFinderProduct=(p:Product)=>p.discoverySource==="customer-link-search"&&(!p.sourceBatch||["hiobuy-customer-discovery","customer-link-discovery"].includes(p.sourceBatch));
const reviewed:Record<string,{name:string;category:PrimaryCategory}>={
 "link-c9dd3b4789dc12361d20fd030701":{name:"Black Botanical-Print Open Abaya",category:"Modest Fashion"}
};
const clean=(s:string)=>withoutEmoji(s).replace(/\s+/g," ").trim();
const typeField=/^(?:product (?:type|name|category)|item type|garment type|apparel type|品名|产品类型|商品类型|服装类型)$/i;

/** Derive names and category from the actual listing, not search terms or
 * incidental marketing words. Recompute for legacy Finder rows on read. */
export function finderProductMetadata(p:Product):Product{
 const raw=clean(p.originalTitle||p.title);
 const supplier=clean(p.supplierTitle||raw);
 const specs=p.sourceSpecs||[];
 const types=specs.filter(s=>typeField.test(s.name.trim())&&s.value.trim().length<=100).map(s=>clean(s.value));
 const evidence=[raw,supplier,...types].join(" ");
 const known=reviewed[p.doppelProductId||""];
 const typeHint=types.find(v=>classifyProduct(v)!=="Other");
 const fromType=typeHint?classifyProduct(typeHint):undefined;
 const category=known?.category||(isModestFashion(evidence,p.sellerName)?"Modest Fashion":fromType||classifyProduct(supplier||raw));
 let name=known?.name;
 if(!name){
  // Supplier translations sometimes call full-length open modest robes cardigans.
  const robe=/\brobes?\b/i.test(evidence)&&/\b(?:headscarf|head scarf|hijab|khimar)\b/i.test(evidence);
  const explicitAbaya=/\b(?:abaya|abayas|abayaat)\b|阿巴亚|阿拜亚|عباءة/i.test(evidence);
  if(category==="Modest Fashion"&&(robe||explicitAbaya)){
   const adjectives=[
    /\b(?:open.front|open abaya|open robe|cardigan)\b/i.test(evidence)?"Open":"",
    /\bembroidered\b/i.test(evidence)?"Embroidered":/\b(?:floral|botanical)\b/i.test(evidence)?"Floral":/\b(?:print|printed)\b/i.test(evidence)?"Printed":"",
    /\b(?:batwing|bat wing)\b/i.test(evidence)?"Batwing":""
   ].filter(Boolean);
   name=[...adjectives,"Abaya"].join(" ");
  }else{
   const namingTitle=typeHint?typeHint+" "+supplier:supplier;
   name=titleFromDetails({...p,category,title:namingTitle,originalTitle:raw,displayTitle:undefined,auditedTitle:undefined,discoverySource:undefined},{title:namingTitle,sourceSpecs:specs,variants:(p.variants||[]).filter(v=>typeof v!=="string"),descriptionText:p.descriptionText});
  }
 }
 return {...p,title:raw,originalTitle:raw,category,displayTitle:clean(name||supplier||raw).slice(0,150),auditedTitle:undefined};
}
