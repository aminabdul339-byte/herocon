import Link from "next/link";
import Header from "@/components/Header";
import HomepageMembership from "@/components/HomepageMembership";
import {freeBusinessEdit} from "@/lib/business-catalogue-edit";
import {featuredPreviewIds} from "@/lib/catalogue-access-model";
import {productId} from "@/lib/catalogue";
import AtelierHero from "@/components/AtelierHero";
import ProductCard from "@/components/ProductCard";
import {getBrowseProducts as getProducts} from "@/lib/catalogue-server";
import {findPersonalProduct,isEnrichedPersonalProduct,productPrice as personalPrice} from "@/lib/personal-shop";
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
    {kind:"personal",id:"sg-taobao-96862fa5c7c6e63cd17ae5ad",title:"Double-breasted coat"},
    {kind:"business",id:"0pScWlIvUnsPo8KAske6Mw",title:"Structured shell handbag"},
    {kind:"personal",id:"sg-taobao-e891f76cb1599e2d5f3d3a44",title:"Ribbed knit midi dress"},
    {kind:"business",id:"qLiCZEEhOnut6fHdkH-Bow",title:"Round-cut moissanite ring"},
    {kind:"business",id:"YZ83IwkNXmZvD7Vni39yAA",title:"Nordic marble table lamp"},
    {kind:"personal",id:"sg-taobao-abec3e0421e5f672b1af33fc",title:"Suede-style shirt jacket"},
    {kind:"business",id:"QRkNuDVdU8HbIIdmIF7nnw",title:"Classic slip-on loafers"},
    {kind:"business",id:"GmjNEpN_E9yFppiamWYIJA",title:"Square-frame sunglasses"},
    {kind:"personal",id:"sg-taobao-60d4614fa7a84b736f57cecc",title:"Square-neck jacquard mini dress"},
    {kind:"business",id:"8L5119Y5oUO0MLVrT_w9Uw",title:"Sculptural ceramic vase"},
    {kind:"business",id:"qppWrroX2bKjPNutYU-ZWQ",title:"Pointed-toe occasion heels"},
    {kind:"business",id:"HEWCWVJ5M7RL3Y-J_uV0bg",title:"Body-wave lace-front wig"}
  ] as const;
  const featured=edit.flatMap<{product:import("@/lib/types").Product;title:string;href:string;price?:string;priceNote?:string;kind:"personal"|"business"}>(entry=>{
    if(entry.kind==="personal"){
      const p=findPersonalProduct(entry.id);
      if(!p||!isEnrichedPersonalProduct(p)||!p.imageUrl||!p.originalUrl)return [];
      return [{product:{doppelProductId:p.id,title:p.name,category:p.category,imageUrl:p.imageUrl,images:p.collectedDetails?.images||[],originalMarketplaceUrl:p.originalUrl,sourceMarketplace:"Taobao" as const,hasPartnerDetails:true},title:entry.title,href:"/shop-for-yourself/"+encodeURIComponent(p.id)+"?audience="+(p.gender==="men"?"men":"women"),price:personalPrice(p),priceNote:"Reference price",kind:entry.kind}];
    }
    const p=all.find(p=>productId(p)===entry.id&&p.imageUrl&&p.originalMarketplaceUrl);
    if(!p)return [];
    return [{product:p,title:entry.title,href:"/product/"+encodeURIComponent(productId(p)),price:undefined,priceNote:undefined,kind:entry.kind}];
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
        ? <div className="hm-featured-grid hc-premium-featured-grid">{featured.map(({product,title,href,price,priceNote,kind},i)=><div key={productId(product)} className={"hm-edit-item hm-edit-"+kind}><ProductCard product={product} eager={i<2} titleOverride={title} hrefOverride={href} priceOverride={price} priceNoteOverride={priceNote}/></div>)}</div>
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
