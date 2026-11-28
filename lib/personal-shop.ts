import source from "@/data/shop-personal-merged.json";
import cocoaSource from "@/data/shop-personal-cocoa.json";
import cocoaEnrichment from "@/data/personal-cocoa-enrichment.json";
import sugarSource from "@/data/shop-personal-sugargoo.json";
import detailPhotoRecovery from "@/data/personal-detail-photo-recovery.json";
import englishCopy from "@/data/personal-english-copy.json";
import collectedEnrichment from "@/data/personal-collected-enrichment.json";
import {personalDisplayLink} from "@/lib/personal-display-link";
import {savedOriginalListingTitle,hasSavedPersonalEnrichment} from "@/lib/detail-name-index";
import {previousPersonalName} from "@/lib/previous-personal-names";
import {normalizeMarketplaceLink} from "@/lib/marketplace-links";
import {excludedCatalogueListing} from "@/lib/catalogue-editorial-exclusions";
import {withoutEmoji} from "@/lib/emoji-free";

export type PersonalShopProduct={
 id:string;name:string;originalTitle?:string;category:string;gender:"women"|"men"|"unisex";imageUrl:string;
 originalUrl:string;priceGBP:number|null;priceUSD:number|null;priceCNY:number|null;
 source:string;
 collectedDetails?:{sellerName?:string|null;images:string[];detailImages:string[];descriptionText:string;options:{name:string;options:{name:string;image:string|null;disabled:boolean}[]}[]};
};
const recoveredPhotos:Record<string,{originalUrl:string;images:string[]}>=detailPhotoRecovery;
const translatedTitles:Record<string,string>=englishCopy.titles;
const translatedTerms:Record<string,string>=englishCopy.terms;
const englishTerm=(s:string)=>Object.hasOwn(translatedTerms,s)?translatedTerms[s]:s;
function displayCollectedDetails(d:PersonalShopProduct["collectedDetails"]):PersonalShopProduct["collectedDetails"]{
 if(!d)return undefined;
 return {...d,sellerName:d.sellerName?englishTerm(d.sellerName):d.sellerName,options:d.options.map(g=>({...g,name:englishTerm(g.name),options:g.options.map(o=>({...o,name:englishTerm(o.name)}))}))};
}
const accepted=new Set(["Bags","Shoes","Sunglasses","Clothing","Accessories","Watches","Jewellery"]);
const overlays=collectedEnrichment as Record<string,{originalUrl:string;originalTitle:string;collectedDetails:NonNullable<PersonalShopProduct["collectedDetails"]>}>;
const cocoaOverlays=cocoaEnrichment as Record<string,{originalUrl:string;name:string;originalTitle:string;gender:PersonalShopProduct["gender"];source:string;collectedDetails:NonNullable<PersonalShopProduct["collectedDetails"]>}>;
export const isCollectedPersonalSource=(source:string)=>source==="taobao-fashion-sugargoo-20261128"||source==="taobao-fashion-sugargoo-cocoa-20261128";
const parsed=[...(source as PersonalShopProduct[]).map(p=>{const cocoa=cocoaOverlays[p.id];if(cocoa&&cocoa.originalUrl===p.originalUrl)return {...p,...cocoa};const enrichment=overlays[p.id];return enrichment&&enrichment.originalUrl===p.originalUrl?{...p,originalTitle:enrichment.originalTitle,collectedDetails:enrichment.collectedDetails}:p;}),...(sugarSource as PersonalShopProduct[]),...(cocoaSource as PersonalShopProduct[])];

const seenLinks=new Set<string>();
const seenImages=new Set<string>();
const filtered:PersonalShopProduct[]=[];
for(const p of parsed){
 const originalUrl=normalizeMarketplaceLink(p.originalUrl)||(isCollectedPersonalSource(p.source)?personalDisplayLink(p.originalUrl):null);
 if(!originalUrl||excludedCatalogueListing(originalUrl,p.name)||!accepted.has(p.category)||!p.name.trim()||
    !p.imageUrl||!(p.imageUrl.startsWith("https://")||p.imageUrl.startsWith("/shop-for-yourself-images/"))||
    seenLinks.has(originalUrl)||seenImages.has(p.imageUrl))continue;
 seenLinks.add(originalUrl);
 seenImages.add(p.imageUrl);
 filtered.push({...p,originalTitle:(p.source==="taobao-fashion-sugargoo-cocoa-20261128"?p.originalTitle:undefined)||savedOriginalListingTitle("personal",p.id,originalUrl)||(p.collectedDetails?p.originalTitle:undefined)||p.name,collectedDetails:displayCollectedDetails(p.collectedDetails&&recoveredPhotos[p.id]?.originalUrl===p.originalUrl?{...p.collectedDetails,detailImages:[...new Set([...p.collectedDetails.detailImages,...recoveredPhotos[p.id].images])]}:p.collectedDetails),name:(p.source==="taobao-fashion-sugargoo-cocoa-20261128"?p.name:undefined)||translatedTitles[p.id]||previousPersonalName(p.id,originalUrl,p.imageUrl)||withoutEmoji(p.name).replace(/\s+/g," ").trim(),originalUrl});
}
export const personalShopProducts:ReadonlyArray<PersonalShopProduct>=filtered;
export const findPersonalProduct=(id:string)=>personalShopProducts.find(p=>p.id===id);

/** The new ZABA women’s clothing collection is explicitly included; preserve the previous editorial exclusions for legacy clothing. */
export const audienceProducts=(audience:"men"|"women")=>personalShopProducts.filter(p=>
 (p.gender===audience||p.gender==="unisex") &&
 (audience!=="women"||p.category!=="Clothing"||p.source==="zaba-women-20261127"||p.source.startsWith("taobao-fashion-"))
);

export const productPrice=(p:PersonalShopProduct):string=>{
 if(p.priceGBP!==null&&p.priceGBP>0)return "£"+p.priceGBP.toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2});
 if(p.priceUSD!==null&&p.priceUSD>0)return "$"+p.priceUSD.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
 if(p.priceCNY!==null&&p.priceCNY>0)return "¥"+p.priceCNY.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
 return "See source price";
};

/** Public personal edit requires captured option groups and extra imagery.
 * Retain raw catalogue rows for owner audits and later enrichment. */
export function isEnrichedPersonalProduct(p:PersonalShopProduct):boolean{
 const d=p.collectedDetails;
 const collected=Boolean(d&&d.options.length&&d.options.every(g=>g.options.some(o=>o.name.trim()&&!o.disabled))&&new Set([...d.images,...d.detailImages].filter(u=>u.startsWith("https://"))).size>1);
 return collected||hasSavedPersonalEnrichment(p.id,p.originalUrl);
}
