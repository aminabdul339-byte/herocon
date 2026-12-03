import Link from "next/link";
import {ArrowIcon} from "@/components/ArrowIcon";
import {productPrice,productId} from "@/lib/catalogue";
import type {Product} from "@/lib/types";
import DiscoveryMotion from "@/components/DiscoveryMotion";

const edit=[
 {id:"QqzffRjiMyNKs9xZlSrm9Q",title:"Halter-neck mesh maxi dress",marketplace:"Marketplace"},
 {id:"RRLliwEt0umuU-ICAcFiPg",title:"Highlighted body-wave lace-front wig",marketplace:"Marketplace"},
 {id:"qLiCZEEhOnut6fHdkH-Bow",title:"Moissanite ring",marketplace:"Taobao"},
 {id:"j2R9wzAx7bv39GGzSRkj3Q",title:"Silent Wind Abstract Art",marketplace:"1688"}
] as const;

export default function AtelierHero({products}:{products:Product[]}){
 const cards=edit.flatMap((entry,index)=>{
  const p=products.find(p=>productId(p)===entry.id&&p.imageUrl&&p.originalMarketplaceUrl);
  if(!p||!p.imageUrl)return [];
  return [{id:entry.id,title:entry.title,marketplace:p.sourceMarketplace||entry.marketplace,image:p.imageUrl,price:productPrice(p),position:index+1}];
 });
 return <section className="hd-studio" aria-labelledby="hd-studio-title">
  <div className="hd-studio-copy">
   <p className="hd-studio-eyebrow"><span aria-hidden="true"/>THE HEROCON MARKETPLACE</p>
   <h1 id="hd-studio-title">Your link<br className="hd-desktop-break"/> to China<span className="hd-brand-dot">.</span></h1>
   <p className="hd-studio-description">Discover products, find original supplier listings and explore China’s leading marketplaces — all in one place.</p>
   <div className="hd-studio-actions">
    <Link href="/search" prefetch={true} className="hd-studio-action hd-studio-primary" data-cro-event="home_business">Source for your business <ArrowIcon direction="right"/></Link>
    <Link href="/shop-for-yourself" prefetch={true} className="hd-studio-action hd-studio-secondary" data-cro-event="home_personal">Shop for yourself <ArrowIcon direction="right"/></Link>
   </div>
   <p className="hc-cro-journey-hint"><strong>For businesses:</strong> explore wholesale finds and compare sources. <strong>For yourself:</strong> discover clothing, accessories and more.</p>
   <div className="hd-studio-marketplaces" aria-label="Marketplace sources"><span>Explore listings from</span><div><b>1688</b><b>Taobao</b><b>Weidian</b><b>Tmall</b></div></div>
   <p className="hc-cro-hero-note">Browse free. Reference prices are not checkout totals; purchase on the original marketplace or through an independent agent.</p>
  </div>
  <DiscoveryMotion cards={cards}/>
 </section>;
}
