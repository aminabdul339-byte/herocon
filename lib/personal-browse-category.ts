import type {PersonalShopProduct} from "./personal-shop";
import {recommendationKind} from "./related-products";

// Browse taxonomy only. Keep the imported category intact for eligibility,
// editorial ordering, supplier records, cart logic and recommendation ranking.
export const PERSONAL_CLOTHING_CATEGORIES=[
 "Jackets & Coats","Tops","Knitwear","Hoodies & Sweatshirts","Bottoms",
 "Dresses & Jumpsuits","Co-ords & Sets","Underwear & Sleepwear","Other Clothing"
] as const;
const clothingSet=new Set<string>(PERSONAL_CLOTHING_CATEGORIES);
export const isPersonalClothingCategory=(category:string)=>clothingSet.has(category);

export function personalBrowseCategory(p:Pick<PersonalShopProduct,"category"|"name"|"originalTitle">):string{
 if(p.category!=="Clothing")return p.category;
 const title=p.name.normalize("NFKC").replace(/[’‘]/g,"'");
 const s=title+" "+(p.originalTitle||"");
 const top=/\b(?:hoodies?|sweatshirts?|shirts?|blouses?|tops?|cardigans?|sweaters?|jumpers?|jackets?|blazers?|waistcoats?|vests?|t[ -]?shirts?)\b/i;
 const bottom=/\b(?:trousers?|pants?|jeans|skirts?|shorts|skorts?|culottes|joggers?|sweatpants|leggings)\b/i;
 const explicitSet=/\b(?:co[ -]?ords?|two[ -]?piece|three[ -]?piece|tracksuits?|matching sets?|(?:clothing|outfit|suit|sweater|knit|lounge|top|shorts|trouser|pants) sets?|suit sets?)\b/i;
 const joined=/\b(?:and|with)\b|&|\+/i;
 if(explicitSet.test(title)||(/套装|两件套|三件套/.test(s))||(top.test(title)&&bottom.test(title)&&joined.test(title)))return "Co-ords & Sets";
 if(/\b(?:jumpsuits?|rompers?|playsuits?|ski suits?|shirt dress|sweater dress|knitted dress|vest dress|t[ -]?shirt dress|dresses|dress|gowns?)\b/i.test(title)||/连衣裙|连体裤|连体衣/.test(s))return "Dresses & Jumpsuits";
 const kind=recommendationKind(title,"Clothing");
 if(kind==="jacket"||kind==="coat"||kind==="gilet"||(!kind&&/外套|夹克|大衣|风衣|羽绒服|西装外套|棉服/.test(s)))return "Jackets & Coats";
 if(kind==="hoodie"||kind==="sweatshirt"||(!kind&&/卫衣|连帽衫/.test(s)))return "Hoodies & Sweatshirts";
 if(kind==="cardigan"||kind==="sweater"||(!kind&&/针织衫|毛衣|开衫/.test(s)))return "Knitwear";
 if(kind&&["jeans","skort","shorts","joggers","trousers","skirt"].includes(kind)||(!kind&&/牛仔裤|半身裙|短裤|长裤|休闲裤|阔腿裤|打底裤|裤子|裙裤/.test(s)))return "Bottoms";
 if(kind==="bra"||kind==="underwear"||kind==="pyjamas"||(!kind&&/内衣|内裤|睡衣|家居服/.test(s)))return "Underwear & Sleepwear";
 if(kind&&["polo","t-shirt","shirt","vest-top","top"].includes(kind)||(!kind&&/衬衫|衬衣|上衣|背心|吊带|短袖|长袖|T恤/.test(s)))return "Tops";
 return "Other Clothing";
}
export function matchesPersonalBrowseCategory(p:PersonalShopProduct,category:string){
 return category==="All"||(category==="Clothing"?p.category==="Clothing":personalBrowseCategory(p)===category);
}
