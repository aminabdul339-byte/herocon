import "server-only";
import {shortPublicCache} from "@/lib/short-public-cache";
import {personalAll} from "@/lib/catalogue-access";
import {type PersonalShopProduct} from "@/lib/personal-shop";
import {enrichPersonalCards} from "@/lib/personal-shop-enrichment";
import {mixPersonalEdit} from "@/lib/personal-shop-edit";
import {mixWomenFeatured} from "@/lib/women-featured-mix";
import {PERSONAL_CLOTHING_CATEGORIES,personalBrowseCategory,matchesPersonalBrowseCategory} from "@/lib/personal-browse-category";
export type Audience="women"|"men";
export type Filters={audience:Audience;category:string;q:string;sort:string;page:number};
export const PER_PAGE=24;
const ORDER:Record<Audience,string[]>={
 women:[...PERSONAL_CLOTHING_CATEGORIES,"Bags","Sunglasses","Jewellery","Shoes","Accessories","Watches"],
 men:[...PERSONAL_CLOTHING_CATEGORIES,"Shoes","Sunglasses","Accessories","Bags","Watches","Jewellery"]
};
export const genderName:Record<Audience,string>={women:"women's",men:"men's"};
function nameCompare(a:PersonalShopProduct,b:PersonalShopProduct){return a.name.localeCompare(b.name,"en",{sensitivity:"base",numeric:true});}


async function computePersonalBrowse(filters:Filters){
 const {audience}=filters;const sort=filters.sort;
 const [women,men]=await Promise.all([personalAll("women"),personalAll("men")]);
 const available=(a:Audience)=>a==="women"?women:men;
 const everything=available(audience);
 const categoryTotals=new Map<string,number>();
 for(const x of everything){const key=personalBrowseCategory(x);categoryTotals.set(key,(categoryTotals.get(key)||0)+1);}
 const availableCategories=ORDER[audience].filter(x=>categoryTotals.has(x));
 const category=availableCategories.includes(filters.category)||filters.category==="Clothing"?filters.category:"All";
 const clothingCategories=availableCategories.filter(x=>(PERSONAL_CLOTHING_CATEGORIES as readonly string[]).includes(x));
 const clothingActive=category==="Clothing"||clothingCategories.includes(category);
 const primaryCategories=["All",...(clothingCategories.length?["Clothing"]:[]),...["Bags","Shoes","Jewellery","Sunglasses","Accessories","Watches"].filter(x=>availableCategories.includes(x))];
 const query=filters.q.trim().toLowerCase();
 const source=everything;
 let matching=source.filter(x=>matchesPersonalBrowseCategory(x,category)&&(!query||(x.name+" "+x.category+" "+personalBrowseCategory(x)).toLowerCase().includes(query)));
 matching.sort((a,b)=>{
  if(sort==="name")return nameCompare(a,b);
  const ca=ORDER[audience].indexOf(personalBrowseCategory(a)),cb=ORDER[audience].indexOf(personalBrowseCategory(b));
  return ca-cb || a.name.localeCompare(b.name,"en",{sensitivity:"base",numeric:true});
 });
 if(category==="All"&&!query&&sort==="featured")matching=audience==="women"?mixWomenFeatured(matching,personalBrowseCategory):mixPersonalEdit(matching,audience);

 return {audience,sort,women,men,available,everything,category,clothingCategories,clothingActive,primaryCategories,query,matching};
}
export async function personalCards(visible:PersonalShopProduct[]){
 const shown=await enrichPersonalCards(visible);
 return shown.map(({collectedDetails,...card})=>card);
}

const browseCache=shortPublicCache<Awaited<ReturnType<typeof computePersonalBrowse>>>(10,25000);
export function personalBrowse(filters:Filters){
 const key=JSON.stringify([filters.audience,filters.category,filters.q.trim().toLowerCase(),filters.sort]);
 // Page is only used to slice matching results by the caller.
 return browseCache(key,()=>computePersonalBrowse(filters));
}
