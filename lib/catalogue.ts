import type{Product,Variant}from"./types";
import {rankRelated} from "./related-products";
import {conciseProductTitle} from "./product-title";
export const productId=(p:Product)=>p.doppelProductId||p.canonicalId?.replace(/^doppel:/,"")||"";
export const productPrice=(p:Product)=>p.price||(p.priceGBP!=null?`£${p.priceGBP.toFixed(2)}`:"View marketplace price");
export {conciseProductTitle as cleanTitle} from "./product-title";
export function imagesFor(p:Product){const urls=[p.imageUrl,...(p.images||[])].filter((x):x is string=>Boolean(x)&&/^https?:\/\//.test(x as string));const seen=new Set<string>();return urls.filter(u=>{const k=u.split("?")[0];if(seen.has(k))return false;seen.add(k);return true})}
export function variantsFor(p:Product):Variant[]{return(p.variants||[]).map((v,i)=>typeof v==="string"?{id:String(i),label:v,available:true}:{available:true,...v,id:v.id||String(i)})}
export function categorySlug(c?:string){return(c||"other").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
export function related(products:Product[],p:Product,count=8){
 const row=(x:Product)=>({id:productId(x),title:conciseProductTitle(x),category:x.category,url:x.originalMarketplaceUrl,image:x.imageUrl,price:x.priceGBP,product:x});
 return rankRelated(row(p),products.map(row),count).map(x=>x.product);
}
