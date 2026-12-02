import Link from "next/link";
import Header from "@/components/Header";
import HomepageMembership from "@/components/HomepageMembership";
import {freeBusinessEdit} from "@/lib/business-catalogue-edit";
import {featuredPreviewIds} from "@/lib/catalogue-access-model";
import {productId} from "@/lib/catalogue";
import AtelierHero from "@/components/AtelierHero";
import ProductCard from "@/components/ProductCard";
import {getBrowseProducts as getProducts} from "@/lib/catalogue-server";
import {personalAll} from "@/lib/catalogue-access";
import {enrichPersonalCards} from "@/lib/personal-shop-enrichment";
import {getPersonalShopRates} from "@/lib/personal-shop-fx";
import ShopPersonalCard from "@/components/ShopPersonalCard";
import {attachSavedPartnerImages} from "@/lib/catalogue-priority";
import {enrichVisibleProductCards} from "@/lib/marketplace-source-enrichment";
import type {Product} from "@/lib/types";
import type {Metadata} from "next";
import "./discovery-studio.css";

export const revalidate=300;

export const metadata:Metadata={
  title:"Herocon — Your link to China",
  description:"Explore original listings from Chinese marketplaces. Shop for yourself or source for your business with Herocon."
};

function Arrow({up=false}:{up?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">{up?<path d="M5 19 19 5M8 5h11v11"/>:<path d="M4 12h16m-7-7 7 7-7 7"/>}</svg>;
}

export default async function Home(){
  const all=await getProducts();
  const products=[...new Map([...freeBusinessEdit(all),...all.filter(p=>featuredPreviewIds.some(id=>id===productId(p)))].map(p=>[productId(p),p])).values()];
  // The homepage is an editorial selection across both real catalogues.
  // Every pin uses an existing listing, not a generated or substitute image.
  const edit=[
    {kind:"personal",id:"sg-taobao-96862fa5c7c6e63cd17ae5ad"},
    {kind:"business",id:"0pScWlIvUnsPo8KAske6Mw"},
    {kind:"business",id:"sRighigH_nlLEb2RZKDrHg"},
    {kind:"business",id:"qLiCZEEhOnut6fHdkH-Bow"},
    {kind:"business",id:"YZ83IwkNXmZvD7Vni39yAA"},
    {kind:"personal",id:"sg-taobao-abec3e0421e5f672b1af33fc"},
    {kind:"business",id:"QRkNuDVdU8HbIIdmIF7nnw"},
    {kind:"business",id:"GmjNEpN_E9yFppiamWYIJA"},
    {kind:"personal",id:"sg-taobao-60d4614fa7a84b736f57cecc"},
    {kind:"business",id:"8L5119Y5oUO0MLVrT_w9Uw"},
    {kind:"business",id:"qppWrroX2bKjPNutYU-ZWQ"},
    {kind:"business",id:"HEWCWVJ5M7RL3Y-J_uV0bg"}
  ] as const;
  // Use the same eligibility, names, prices and saved-detail readers as the
  // catalogue pages. Pins specify order only, never separate product titles.
  const [women,men,rates]=await Promise.all([personalAll("women"),personalAll("men"),getPersonalShopRates()]);
  const personalById=new Map([...women,...men].map(p=>[p.id,p]));
  const businessById=new Map(all.map(p=>[productId(p),p]));
  const personalPins=edit.flatMap(entry=>{
    const p=entry.kind==="personal"?personalById.get(entry.id):undefined;
    return p?[p]:[];
  });
  const businessPins=edit.flatMap(entry=>{
    const p=entry.kind==="business"?businessById.get(entry.id):undefined;
    return p?.imageUrl&&p.originalMarketplaceUrl?[p]:[];
  });
  const [personalCards,partnerCards,sourceCards]=await Promise.all([
    enrichPersonalCards(personalPins),attachSavedPartnerImages(businessPins),enrichVisibleProductCards(businessPins)
  ]);
  const enrichedBusiness:Product[]=partnerCards.map((p,i)=>{
    const other=sourceCards[i];
    return other?.hasPartnerDetails?{...p,...other,supplierTitle:other.supplierTitle||p.supplierTitle,images:[...new Set([p.imageUrl,...(other.images||[]),...(p.images||[])].filter((url):url is string=>!!url))].slice(0,12),imageUrl:p.imageUrl||other.imageUrl,sellerName:other.sellerName||p.sellerName,variantCount:other.variantCount??p.variantCount}:p;
  });
  const personalCardsById=new Map(personalCards.map(p=>[p.id,p]));
  const businessCardsById=new Map(enrichedBusiness.map(p=>[productId(p),p]));
  const featured=edit.flatMap<{id:string;kind:"personal"|"business";node:React.ReactNode}>(entry=>{
    if(entry.kind==="personal"){
      const product=personalCardsById.get(entry.id);
      return product?[{id:entry.id,kind:entry.kind,node:<ShopPersonalCard product={product} rates={rates} audience={product.gender==="men"?"men":"women"}/>}]:[];
    }
    const product=businessCardsById.get(entry.id);
    return product?[{id:entry.id,kind:entry.kind,node:<ProductCard product={product}/>}]:[];
  });
  return <main className="hm-home">
    <div className="hm-top-immersive">
      <Header/>
      <AtelierHero products={products}/>
    </div>

    <section className="hm-featured hm-shell" aria-labelledby="hm-featured-title">
      <div className="hm-featured-heading">
        <div><h2 id="hm-featured-title">Explore the catalogue</h2><p className="hm-featured-subtitle">A considered edit of fashion, accessories, jewellery, beauty and home finds.</p></div>
        <div className="hm-edit-links"><Link className="hm-featured-view-all" href="/shop-for-yourself">Shop for yourself <Arrow up/></Link><Link className="hm-featured-view-all" href="/search">Explore all products <Arrow up/></Link></div>
      </div>
      {featured.length>0
        ? <div className="hm-featured-grid hc-premium-featured-grid">{featured.map(({id,kind,node})=><div key={id} className={"hm-edit-item hm-edit-"+kind}>{node}</div>)}</div>
        : <div className="hm-featured-empty"><p>Our next edit is on its way.</p><Link href="/shop-for-yourself">Browse all products <Arrow up/></Link></div>}
    </section>

    <div className="hm-bottom hm-shell">
      <p>Found something elsewhere? <span>Bring the original product link to Herocon.</span></p>
      <div><Link href="/find-product">Paste a product link <Arrow up/></Link></div>
    </div>
    <HomepageMembership/>
    <p className="hm-disclaimer hm-shell">Herocon helps you discover products and original sources. Purchases are currently handled by external marketplaces or buying agents.</p>
  </main>;
}
