import "server-only";
import {shortPublicCache} from "@/lib/short-public-cache";
import type {Product} from "@/lib/types";
import {productSearchScore} from "@/lib/product-search";
import {PRIMARY_CATEGORIES,resolveCategory} from "@/lib/product-taxonomy";
import {getBrowseProducts as getProducts} from "@/lib/catalogue-server";
import {enrichVisibleProductCards} from "@/lib/marketplace-source-enrichment";
import {prioritizeSavedPartnerProducts,attachSavedPartnerImages} from "@/lib/catalogue-priority";
import {prioritizeJewelleryDiscovery} from "@/lib/jewellery-discovery-order";
import {prioritizeHairDiscovery} from "@/lib/hair-discovery-order";
import {preserveBusinessOrder,restoreBusinessEditThumbnails} from "@/lib/business-catalogue-edit";
export const BROWSE_PAGE_SIZE=24;
async function computeBusinessBrowse(s:Record<string,string|undefined>){
 const all=await getProducts();
 const query=typeof s.q==="string"?s.q.trim().slice(0,160):"",requestedCategory=(s.category||"").trim(),cat=/^(?:sets?\s*&\s*co-ords|co-ords|sets?)$/i.test(requestedCategory)?"":resolveCategory(requestedCategory)||requestedCategory,sort=["newest","price-asc","price-desc"].includes(s.sort||"")?s.sort!:"recommended";
 const collection=s.collection==="clothing"?"clothing":"";

 const clothingCategories=new Set(["Tops","Bottoms","Dresses","Modest Fashion","Outerwear","Underwear & Lingerie","Sleepwear & Loungewear"]);
 const clothingCount=all.filter(p=>clothingCategories.has(p.category||"")).length;
 const preview=all;
 const scored=preview.map(p=>({product:p,score:productSearchScore(p,query)})).filter(x=>x.score>0&&(!cat||x.product.category===cat)&&(!collection||clothingCategories.has(x.product.category||"")));
 if(query)scored.sort((a,b)=>b.score-a.score);
 let products=scored.map(x=>x.product);
 // Mark saved supplier details first; explicit sorting must then apply
 // across the entire catalogue rather than separately within saved groups.
 if((query||cat||collection||sort!=="recommended"))products=await prioritizeSavedPartnerProducts(products);
 if(cat==="Wigs & Hair Extensions"&&!query&&sort==="recommended")products=prioritizeHairDiscovery(products);
 if(cat==="Jewellery"&&!query&&sort==="recommended")products=prioritizeJewelleryDiscovery(products);
 const price=(p:typeof products[number])=>{
  if(typeof p.priceGBP==="number"&&Number.isFinite(p.priceGBP))return p.priceGBP;
  const match=(p.price||"").trim().match(/^£\s*([\d,]+(?:\.\d+)?)$/);
  return match?Number(match[1].replace(/,/g,"")):null;
 };

 if(sort==="price-asc"||sort==="price-desc")products=[...products].sort((a,b)=>{
  const left=price(a),right=price(b);
  if(left===null)return right===null?0:1;
  if(right===null)return -1;
  return sort==="price-asc"?left-right:right-left;
 });
 if(sort==="newest")products=[...products].sort((a,b)=>(b.collectedAt||"").localeCompare(a.collectedAt||""));
 // Only the unfiltered Relevant view receives the curated, mixed pagination.
 // Search terms, category browsing, newest and price ordering stay unchanged.
 const isDefaultEdit=!query&&!cat&&!collection&&sort==="recommended";
 if(isDefaultEdit)products=preserveBusinessOrder(products);

 return {all,query,cat,sort,collection,clothingCategories,clothingCount,preview,products,isDefaultEdit};
}
export async function businessCards(visible:Product[],isDefaultEdit:boolean):Promise<Product[]>{
 const [partnerCards,sourceCards]=await Promise.all([attachSavedPartnerImages(visible),enrichVisibleProductCards(visible)]);
 const enriched=partnerCards.map((p,i)=>{const other=sourceCards[i];return other.hasPartnerDetails?{...p,...other,supplierTitle:other.supplierTitle||p.supplierTitle,images:[...new Set([p.imageUrl,...(other.images||[]),...(p.images||[])].filter((url):url is string=>!!url))].slice(0,12),imageUrl:p.imageUrl||other.imageUrl,sellerName:other.sellerName||p.sellerName,variantCount:other.variantCount??p.variantCount}:p;});
 const shown=isDefaultEdit?restoreBusinessEditThumbnails(enriched,visible):enriched;

 return shown.map(p=>({canonicalId:p.canonicalId,doppelProductId:p.doppelProductId,title:p.title,auditedTitle:p.auditedTitle,titleHints:p.titleHints,displayTitle:p.displayTitle,discoverySource:p.discoverySource,supplierTitle:p.supplierTitle,originalTitle:p.originalTitle,category:p.category,imageUrl:p.imageUrl,images:p.images,price:p.price,priceGBP:p.priceGBP,hasPartnerDetails:p.hasPartnerDetails,variantCount:p.variantCount}));
}

const browseCache=shortPublicCache<Awaited<ReturnType<typeof computeBusinessBrowse>>>(10,25000);
export function businessBrowse(s:Record<string,string|undefined>){
 const filters={q:(s.q||"").trim().slice(0,160),category:(s.category||"").trim(),collection:s.collection==="clothing"?"clothing":"",sort:["newest","price-asc","price-desc"].includes(s.sort||"")?s.sort:"recommended"};
 // Preserve user-visible query/filter order; cache only the public computation.
 return browseCache(JSON.stringify(filters),()=>computeBusinessBrowse(filters));
}
