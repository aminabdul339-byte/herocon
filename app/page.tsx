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
  const edit=[
    ["sg-taobao-96862fa5c7c6e63cd17ae5ad","Double-breasted coat"],
    ["sg-taobao-abec3e0421e5f672b1af33fc","Suede-style shirt jacket"],
    ["sg-taobao-dbd210ccb0be3d7bccaf9234","Merino-style cardigan"],
    ["sg-taobao-e7aee031e9def78ab4687c5c","Pleated tailored trousers"],
    ["sg-taobao-ae4f5afadf09ff258f6c826f","Poplin shirt dress"],
    ["personal-taobao-969193838242","Half-zip knit sweater"],
    ["sg-taobao-680738d6e1efec3ee735291f","Belted blazer & trousers"],
    ["sg-taobao-b13b589d540861db5d386cfd","Long-sleeve polo shirt"]
  ] as const;
  const featured=edit.flatMap(([id,title])=>{
    const p=findPersonalProduct(id);
    if(!p||!isEnrichedPersonalProduct(p)||!/zaba/i.test(p.collectedDetails?.sellerName||""))return [];
    return [{p,title}];
  });
  return <main className="hm-home">
    <div className="hm-top-immersive">
      <Header/>
      <AtelierHero products={products}/>
    </div>

    <section className="hm-featured hm-shell" aria-labelledby="hm-featured-title">
      <div className="hm-featured-heading">
        <div><h2 id="hm-featured-title">Explore the catalogue</h2><p className="hm-featured-subtitle">A considered edit of eight pieces from ZABA, for women and men.</p></div>
        <Link className="hm-featured-view-all" href="/shop-for-yourself">Explore all products <Arrow up/></Link>
      </div>
      {featured.length>0
        ? <div className="hm-featured-grid hc-premium-featured-grid">{featured.map(({p,title},i)=><ProductCard key={p.id} product={{doppelProductId:p.id,title:p.name,category:p.category,imageUrl:p.imageUrl,images:p.collectedDetails?.images||[],originalMarketplaceUrl:p.originalUrl,sourceMarketplace:"Taobao",hasPartnerDetails:true}} eager={i<2} titleOverride={title} hrefOverride={"/shop-for-yourself/"+encodeURIComponent(p.id)+"?audience="+p.gender} priceOverride={personalPrice(p)} priceNoteOverride="Reference price"/>)}</div>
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
