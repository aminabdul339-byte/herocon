/** Local, deterministic recommendation ranking. No supplier or AI requests. */
export type RelatedRow={id:string;title:string;category?:string;url?:string;image?:string;price?:number|null};
type Rule=[RegExp,string];
const clothing:Rule[]=[
 [/\b(?:abaya|abayas)\b/i,"abaya"],[/\b(?:thobe|thawb)s?\b/i,"thobe"],[/\bjilbabs?\b/i,"jilbab"],[/\b(?:kaftan|caftan)s?\b/i,"kaftan"],[/\bkhimars?\b/i,"khimar"],[/\bhijabs?\b/i,"hijab"],[/\bniqabs?\b/i,"niqab"],
 [/\b(?:shirt[ -]jacket|denim jacket|fleece jacket|puffer jacket|down jacket|bomber jacket|harrington jacket|softshell jacket|soft[ -]shell jacket|windbreaker jacket|quilted jacket|varsity jacket|leather jacket|biker jacket)s?\b/i,"jacket"],
 [/\b(?:jackets?|windbreakers?|blazers?|anoraks?|parkas?)\b/i,"jacket"],
 [/\b(?:coats?|trench coats?)\b/i,"coat"],
 [/\b(?:gilets?|waistcoats?|padded vests?|fleece vests?)\b/i,"gilet"],
 [/\b(?:jeans|denim trousers|denim pants)\b/i,"jeans"],
 [/\b(?:culottes|skorts?)\b/i,"skort"],
 [/\b(?:shorts|mid[ -]pants)\b/i,"shorts"],
 [/\b(?:joggers?|sweatpants|track pants)\b/i,"joggers"],
 [/\b(?:trousers|pants|leggings)\b/i,"trousers"],
 [/\b(?:skirts?)\b/i,"skirt"],[/\b(?:dresses|dress|gowns?)\b/i,"dress"],
 [/\b(?:hoodies?|hooded sweatshirts?)\b/i,"hoodie"],[/\bcardigans?\b/i,"cardigan"],
 [/\b(?:sweatshirts?|fleece pullovers?)\b/i,"sweatshirt"],[/\b(?:sweaters?|jumpers?|knitwear|pullovers?)\b/i,"sweater"],
 [/\b(?:polo shirts?|knitted polo|polo collar|polo sweater|polo top)\b/i,"polo"],
 [/\b(?:t[ -]?shirts?|tees?)\b/i,"t-shirt"],[/\b(?:shirts?|blouses?)\b/i,"shirt"],
 [/\b(?:camisoles?|tank tops?|vest tops?|sleeveless tops?|vests?)\b/i,"vest-top"],[/\b(?:tops?|base layers?)\b/i,"top"],
 [/\b(?:bras?|brassieres?)\b/i,"bra"],[/\b(?:boxer briefs|boxers?|underwear|panties)\b/i,"underwear"],[/\b(?:pyjamas?|pajamas?)\b/i,"pyjamas"]
];
const rules:Record<string,Rule[]>={
 Bags:[[/\b(?:backpacks?|rucksacks?)\b/i,"backpack"],[/\b(?:wallets?|card holders?|purses?)\b/i,"wallet"],[/\b(?:tote bags?|totes?)\b/i,"tote"],[/\b(?:crossbody|cross-body|messenger bag)\b/i,"crossbody"],[/\b(?:shoulder bags?)\b/i,"shoulder-bag"],[/\b(?:clutches?|clutch bags?)\b/i,"clutch"],[/\b(?:handbags?|bags?)\b/i,"bag"]],
 Shoes:[[/\b(?:boots?|booties)\b/i,"boots"],[/\b(?:trainers?|sneakers?|basketball shoes|running shoes)\b/i,"trainers"],[/\b(?:heels?|pumps|stilettos?)\b/i,"heels"],[/\b(?:sandals?|slides?)\b/i,"sandals"],[/\b(?:loafers?|moccasins?)\b/i,"loafers"],[/\b(?:slippers?)\b/i,"slippers"],[/\b(?:flats?|ballet shoes)\b/i,"flats"]],
 Jewellery:[[/\b(?:earrings?|ear studs?|ear cuffs?)\b/i,"earrings"],[/\b(?:necklaces?|pendants?)\b/i,"necklace"],[/\b(?:bracelets?|bangles?)\b/i,"bracelet"],[/\b(?:rings?|signets?)\b/i,"ring"],[/\b(?:brooches|brooch)\b/i,"brooch"]],
 Accessories:[[/\b(?:sunglasses|eyewear)\b/i,"sunglasses"],[/\b(?:scarves|scarf)\b/i,"scarf"],[/\b(?:belts?)\b/i,"belt"],[/\b(?:caps?|hats?|beanies?)\b/i,"hat"],[/\b(?:socks?|stockings?)\b/i,"socks"],[/\b(?:gloves?|mittens?)\b/i,"gloves"],[/\b(?:ties?|bow ties?)\b/i,"tie"]],
 "Home & Decor":[[/\b(?:vases?|flower vessels?)\b/i,"vase"],[/\b(?:candle holders?|candlesticks?)\b/i,"candle-holder"],[/\b(?:figurines?|statues?|sculptures?|ornaments?)\b/i,"ornament"],[/\b(?:wall art|paintings?|posters?)\b/i,"wall-art"],[/\b(?:trays?)\b/i,"tray"],[/\b(?:mirrors?)\b/i,"mirror"]],
 Lighting:[[/\bchandeliers?\b/i,"chandelier"],[/\b(?:floor lamps?|standing lamps?)\b/i,"floor-lamp"],[/\b(?:table lamps?|desk lamps?|bedside lamps?)\b/i,"table-lamp"],[/\b(?:wall lamps?|wall lights?|sconces?)\b/i,"wall-light"],[/\b(?:ceiling lights?|ceiling lamps?)\b/i,"ceiling-light"],[/\b(?:led strips?|neon lights?)\b/i,"led-light"],[/\b(?:lamps?)\b/i,"lamp"]],
 Furniture:[[/\b(?:chairs?|stools?|armchairs?)\b/i,"chair"],[/\b(?:sofas?|couches?)\b/i,"sofa"],[/\b(?:tables?|desks?)\b/i,"table"],[/\b(?:cabinets?|wardrobes?|sideboards?)\b/i,"cabinet"],[/\b(?:beds?|mattresses|mattress)\b/i,"bed"]],
 "Flowers & Gifts":[[/\b(?:bouquets?)\b/i,"bouquet"],[/\b(?:gift sets?|gift boxes)\b/i,"gift-set"],[/\b(?:gift bags?)\b/i,"gift-bag"],[/\b(?:plush|dolls?|teddy bears?)\b/i,"plush-gift"]],
 "Wigs & Hair Extensions":[[/\b(?:wigs?)\b/i,"wig"],[/\b(?:extensions?|bundles?|wefts?)\b/i,"extensions"],[/\b(?:hairpieces?|ponytails?|buns?)\b/i,"hairpiece"]],
 "Hair Accessories":[[/\b(?:claw clips?|hair claws?)\b/i,"claw-clip"],[/\b(?:scrunchies|hair ties?)\b/i,"hair-tie"],[/\b(?:hair clips?|barrettes?|hairpins?)\b/i,"hair-clip"],[/\b(?:headbands?|hairbands?)\b/i,"headband"],[/\b(?:bows?)\b/i,"bow"]],
 "Nails & Nail Supplies":[[/\b(?:press[ -]?on|false nails?|fake nails?|wearable nails?)\b/i,"press-on"],[/\b(?:nail tips?)\b/i,"nail-tips"],[/\b(?:nail polish|gel polish)\b/i,"polish"],[/\b(?:nail stickers?|decals?)\b/i,"stickers"],[/\b(?:nail drills?)\b/i,"drill"]],
 "Electronics & Tech":[[/\b(?:phone cases?|iphone cases?|phone covers?)\b/i,"phone-case"],[/\b(?:headphones?|earbuds?|earphones?|headsets?)\b/i,"headphones"],[/\b(?:keyboards?)\b/i,"keyboard"],[/\b(?:speakers?)\b/i,"speaker"],[/\b(?:chargers?)\b/i,"charger"]],
 "Home Textiles":[[/\b(?:rugs?|carpets?|floor mats?)\b/i,"rug"],[/\b(?:pillows?|cushions?|pillowcases?)\b/i,"cushion"],[/\b(?:throws?|blankets?)\b/i,"blanket"],[/\b(?:bed sheets?|fitted sheets?)\b/i,"sheets"]]
};
const apparel=new Set(["Clothing","Tops","Bottoms","Dresses","Outerwear","Modest Fashion","Underwear & Lingerie","Sleepwear & Loungewear"]);
const apparelKind=(s:string,category:string)=>{
 // Strong primary garment phrases override ambiguous incidental supplier words.
 if(category==="Modest Fashion"&&/\b(?:abaya|robes?)\b/i.test(s))return "abaya";
 if(/\b(?:soft[ -]?shell jacket pants|jacket trousers)\b/i.test(s))return "trousers";
 if(/\b(?:sweater dress|knit(?:ted)? dress|shirt dress|t[ -]?shirt dress|vest dress)\b/i.test(s))return "dress";
 if(/\b(?:padded bra|bra vest|padded camisole)\b/i.test(s))return "vest-top";
 const hits=clothing.flatMap(([re,kind],priority)=>{const m=re.exec(s);return m?[{kind,index:m.index,length:m[0].length,priority}]:[]});
 // For multi-noun supplier titles, the first meaningful garment phrase is
 // usually the actual product, rather than later search-engine keywords.
 return hits.sort((a,b)=>a.index-b.index||b.length-a.length||a.priority-b.priority)[0]?.kind;
};
export function recommendationKind(title:string,category=""):string|undefined {
 const s=title.normalize("NFKC").replace(/[’‘]/g,"'").replace(/\s+/g," ").trim();
 if(apparel.has(category))return apparelKind(s,category);
 if(category==="Sunglasses"||category==="Watches")return category.toLowerCase();
 const list=rules[category==="Fashion Accessories"?"Accessories":category];
 return list?.find(([re])=>re.test(s))?.[1];
}
const featureWords=/\b(?:fleece|sherpa|down|puffer|quilted|padded|hooded|harrington|bomber|denim|leather|suede|windproof|waterproof|softshell|cropped|longline|ribbed|knitted|pleated|striped|plaid|checked|floral|embroidered|linen|cotton|wide-leg|straight-leg|barrel-leg|drawstring|cargo|running|oversized|fitted|mini|midi|maxi|gold|silver|pearl|quartz|mechanical|canvas|nylon|wool|ceramic|wooden)\b/gi;
const noise=new Set("the and for with new style fashion women woman womens men mens unisex product original high quality autumn winter spring summer casual versatile loose regular clothing model factory sales top".split(" "));
const words=(s:string)=>new Set((s.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!noise.has(w)));
const features=(s:string)=>new Set((s.toLowerCase().match(featureWords)||[]).map(w=>w==="checked"?"plaid":w));
const intersect=(a:Set<string>,b:Set<string>)=>[...a].filter(w=>b.has(w)).length;
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
const photo=(s?:string)=>{
 if(!s)return "";
 if(s.startsWith("/shop-for-yourself-images/"))return s.split("?")[0];
 try{const u=new URL(s);if(/(?:^|\.)alicdn\.com$/.test(u.hostname))return u.pathname.match(/O1CN[A-Za-z0-9]+/)?.[0]||u.href;if(u.hostname==="drive.google.com")return u.searchParams.get("id")||u.href;return u.href;}catch{return s;}
};
export function rankRelated<T extends RelatedRow>(target:RelatedRow,items:readonly T[],limit:number):T[]{
 if(limit<=0)return [];
 const kind=recommendationKind(target.title,target.category),base=words(target.title),style=features(target.title);
 const ranked=items.flatMap(row=>{
  if(!row.id||row.id===target.id||!row.image||!target.category||row.category!==target.category||
   (target.url&&row.url===target.url)||(photo(target.image)&&photo(row.image)===photo(target.image)))return [];
  const next=recommendationKind(row.title,row.category),shared=intersect(base,words(row.title)),similarStyle=intersect(style,features(row.title));
  // Never pad a known product type with unrelated items just to fill the grid.
  // For uncategorised types, require meaningful title overlap.
  if(kind?next!==kind:next||shared<2)return [];
  const price=target.price&&row.price&&target.price>0&&row.price>0?Math.max(0,8-Math.abs(Math.log(row.price/target.price))*5):0;
  return [{row,score:similarStyle*24+Math.min(shared,8)*3+price,tie:hash(target.id+"|"+row.id)}];
 }).sort((a,b)=>b.score-a.score||a.tie-b.tie||a.row.id.localeCompare(b.row.id));
 const used=new Set<string>(),urls=new Set<string>(),out:T[]=[];
 for(const {row} of ranked){const p=photo(row.image);if((p&&used.has(p))||(row.url&&urls.has(row.url)))continue;if(p)used.add(p);if(row.url)urls.add(row.url);out.push(row);if(out.length>=limit)break;}
 return out;
}
