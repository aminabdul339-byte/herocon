import {ArrowIcon} from "@/components/ArrowIcon";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import Header from "@/components/Header";
import {savedDomesticFreight} from "@/lib/saved-domestic-freight";
import ProductExperience from "@/components/ProductExperience";
import ShopPersonalCard from "@/components/ShopPersonalCard";
import {isCollectedPersonalSource,findPersonalProduct,isEnrichedPersonalProduct} from "@/lib/personal-shop";
import {photoIdentity} from "@/lib/catalogue-duplicates";
import {personalAll} from "@/lib/catalogue-access";
import {getPersonalShopRates} from "@/lib/personal-shop-fx";
import {priceAmountGbp,priceIsConverted,ratesDisclosure,shopPrice} from "@/lib/shop-price";
import {getSavedPersonalSource} from "@/lib/personal-shop-enrichment";
import {currentCustomer} from "@/lib/customer-auth";
import {isOwnerPremiumCustomer} from "@/lib/owner-premium";
import {getBaseProducts} from "@/lib/catalogue-server";
import {normalizeMarketplaceLink} from "@/lib/marketplace-links";
import {personalDisplayLink} from "@/lib/personal-display-link";
import {personalOptionRows} from "@/lib/personal-option-preview";
import SourceEnrichmentButton from "@/components/SourceEnrichmentButton";
import {getSavedMarketplaceSource,withMarketplaceSource,toDisplaySupplierDetails} from "@/lib/marketplace-source-enrichment";
import {englishSupplierCopy} from "@/lib/supplier-english";
import type {Product} from "@/lib/types";
import {unavailableSourceHashes,isUnavailableSource} from "@/lib/catalogue-unavailable";
import "../shop-for-yourself.css";
import "../personal-shop-v2.css";

export const dynamic="force-dynamic";
type Params={params:Promise<{id:string}>;searchParams:Promise<{audience?:string}>};

export async function generateMetadata({params}:Params):Promise<Metadata>{
 const {id}=await params;
 const item=findPersonalProduct(id);
 if(!item||!isEnrichedPersonalProduct(item))return {title:"Product not found | Herocon"};
 return {title:item.name+" | The Personal Edit | Herocon",description:"Explore "+item.name+" with its GBP reference price and original marketplace listing."};
}

export default async function ShopProductPage({params,searchParams}:Params){
 const {id}=await params;
 const item=findPersonalProduct(id);
 const hidden=await unavailableSourceHashes();
 if(!item||!isEnrichedPersonalProduct(item)||isUnavailableSource(item.originalUrl,hidden))notFound();
 const search=await searchParams;
 const audience=item.gender==="unisex"
  ?(search.audience==="men"?"men":"women")
  :item.gender;
 const [rates,source,enrichment,customer,baseProducts]=await Promise.all([
  getPersonalShopRates(),getSavedPersonalSource(item.originalUrl).then(englishSupplierCopy),
  getSavedMarketplaceSource(item.originalUrl).then(englishSupplierCopy),currentCustomer(),getBaseProducts()
 ]);
 // Reuse previously imported catalogue metadata for the exact same supplier
 // URL instead of making an unnecessary marketplace request.
 const canonical=normalizeMarketplaceLink(item.originalUrl);
 const saved=canonical?baseProducts.find(p=>normalizeMarketplaceLink(p.originalMarketplaceUrl)===canonical):undefined;
 const ownerId=process.env.HEROCON_TRIAL_OWNER_USER_ID?.trim()
  ||process.env.HEROCON_MEMBERSHIP_OWNER_TEST_USER_ID?.trim();
 const owner=Boolean(ownerId&&customer?.id===ownerId);
 const collected=item.collectedDetails;
 const displayLink=isCollectedPersonalSource(item.source)?personalDisplayLink(item.originalUrl):null;
 const options=(pattern:RegExp)=>collected?.options.filter(g=>pattern.test(g.name)).flatMap(g=>g.options.filter(o=>!o.disabled).map(o=>o.name))||[];
 const price=shopPrice(item,rates);
 const amount=priceAmountGbp(item,rates);
 const product:Product={
  canonicalId:"personal:"+item.id,doppelProductId:item.id,
  title:item.name,displayTitle:item.name,originalTitle:item.originalTitle||item.name,
  category:item.category,
  imageUrl:item.imageUrl,
  images:[...new Set([item.imageUrl,...(saved?.images||[]),...(source?.images||[]),...(collected?.images||[])])].slice(0,36),
  sellerName:source?.sellerName||saved?.sellerName||collected?.sellerName||undefined,
  variantCount:source?.variants.length||saved?.variantCount,
  variants:saved?.variants,
  descriptionText:saved?.descriptionText||collected?.descriptionText,
  detailImages:[...new Set([...(collected?.detailImages||[]),...(saved?.detailImages||[]),...(source?.detailImages||[])])],
  ...(collected?{colours:options(/colou?r|颜色|色号/i),sizes:options(/size|尺码|尺寸/i),styles:options(/style|款式/i),sourceSpecs:collected.options.map(g=>({name:g.name,value:g.options.map(o=>o.name).join(", ")}))}:{}),
  ...(saved?.sourceSpecs&&!(collected&&item.source==="taobao-fashion-sugargoo-cocoa-20261128")?{sourceSpecs:saved.sourceSpecs}:{}),
  originalMarketplaceUrl:item.originalUrl,
  sourceMarketplace:item.originalUrl.includes("1688.com")?"1688":item.originalUrl.includes("taobao.com")?"Taobao":"Weidian",
  ...(amount!==null?{priceGBP:amount}:{}),
  price
 };
 const shownProduct=await englishSupplierCopy(withMarketplaceSource(product,enrichment));
 const previewRows=collected&&!enrichment?.variants.length&&!source?.variants.length?personalOptionRows(await englishSupplierCopy(collected.options)):undefined;
 const allGallery=[...new Set([item.imageUrl,...(enrichment?.images||[]),...(saved?.images||[]),...(source?.images||[]),...(collected?.images||[])])];
 const gallery=collected?allGallery:allGallery.slice(0,36);
 const related=(await personalAll(audience)).filter(p=>p.id!==item.id&&p.category===item.category&&!(photoIdentity(item.imageUrl)&&photoIdentity(p.imageUrl)===photoIdentity(item.imageUrl)&&p.name.toLowerCase()===item.name.toLowerCase())&&!isUnavailableSource(p.originalUrl,hidden)).slice(0,4);
 const audienceUrl="/shop-for-yourself?audience="+audience;
 return <main className="hc-self hc-self-v2 hc-personal-product-page" data-audience={audience}>
   <Header/>
   <div className="hc-self-wrap hc-personal-detail-wrap">
     <nav className="hc-personal-breadcrumb" aria-label="Product breadcrumbs">
       <Link href="/">Herocon</Link><span>/</span>
       <Link href={audienceUrl+"#browse-finds"}>{audience==="women"?"Women’s Edit":"Men’s Edit"}</Link><span>/</span>
       <Link href={audienceUrl+"&category="+encodeURIComponent(item.category)+"#browse-finds"}>{item.category}</Link>
     </nav>
     <div className="hc-personal-experience">
       <ProductExperience
         key={item.id}
         product={shownProduct}
         id={item.id}
         title={item.name}
         images={gallery}
         price={price}
         gbpOnly
         initialSource={enrichment?{...toDisplaySupplierDetails(enrichment),chinaDomesticFreight:enrichment.chinaDomesticFreight??await savedDomesticFreight(item.originalUrl)}:source?{...source,chinaDomesticFreight:await savedDomesticFreight(item.originalUrl)}:undefined}
         initialFx={(enrichment||source)?{rate:rates.cnyToGbp,date:rates.cnyDate}:undefined}
         buckydropEnabled={Boolean(source&&!enrichment)}
         sourceLookupFailed={!source&&!enrichment}
         customProductPath={"/shop-for-yourself/"+encodeURIComponent(item.id)+"?audience="+audience}
         ownerDirectBuy={!displayLink&&!previewRows?.length&&isOwnerPremiumCustomer(customer)}
         displayListingUrl={displayLink||undefined}
         previewRows={previewRows}
       />
     </div>
     {owner&&!displayLink&&<SourceEnrichmentButton productId={item.id} collection="personal" providerConnected={Boolean(process.env.HIOBUY_API_KEY?.trim())}/>}
     <aside className="hc-personal-detail-reference" aria-label="Price and marketplace notes">
       <div><strong>{priceIsConverted(item)?"Approximate GBP estimate":"Reference price in GBP"}</strong><p>{ratesDisclosure(rates)} This reference amount is not a live offer. Final prices, delivery, taxes and any agent fees may vary.</p></div>
       <div><strong>Original marketplace only</strong><p>Direct source links open the original Weidian, Taobao or 1688 listing. Herocon cannot independently confirm supplier inventory, brand authenticity or product quality.</p></div>
     </aside>
     {related.length>0&&<section className="hc-personal-detail-related" aria-labelledby="hc-personal-related-title">
       <div className="hc-personal-related-heading"><div><span className="hc-personal-detail-kicker">MORE TO DISCOVER</span><h2 id="hc-personal-related-title">You might also <em>love.</em></h2></div>
         <Link href={audienceUrl+"&category="+encodeURIComponent(item.category)+"#browse-finds"}>Explore {item.category.toLowerCase()} <ArrowIcon direction="right"/></Link>
       </div>
       <div className="hc-self-grid hc-personal-grid">{related.map(p=><ShopPersonalCard product={p} rates={rates} audience={audience} key={p.id}/>)}</div>
     </section>}
   </div>
 </main>;
}
