import Link from "next/link";
import {ArrowIcon} from "@/components/ArrowIcon";
import type {Product} from "@/lib/types";
import type {PersonalShopProduct} from "@/lib/personal-shop";
import {personalBrowseCategory} from "@/lib/personal-browse-category";

function Icon({kind}:{kind:"discover"|"explore"|"source"|"free"|"price"|"market"}){
 return <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==="discover"?<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>:kind==="explore"?<><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h4"/></>:kind==="source"?<><path d="M13 5h6v6m0-6-9 9"/><path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></>:kind==="free"?<><rect x="4" y="5" width="16" height="14" rx="3"/><path d="m8 12 3 3 5-6"/></>:kind==="price"?<><path d="M4 5h9l7 7-8 8-8-8z"/><circle cx="8" cy="9" r="1"/></>:<><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c-4 4-4 12 0 16m0-16c4 4 4 12 0 16"/></>}</svg>
}
export function HomeDiscovery({business,women,men}:{business:Product[];women:PersonalShopProduct[];men:PersonalShopProduct[]}){
 const businessCategories=new Set(business.map(p=>p.category));
 const personalCategories=new Set(women.map(personalBrowseCategory));
 const options=[
  ...["Jewellery","Wigs & Hair Extensions","Home & Decor","Dresses"].filter(c=>businessCategories.has(c)).map(c=>({label:c==="Wigs & Hair Extensions"?"Wigs & hair":c,href:"/search?category="+encodeURIComponent(c)})),
  ...["Knitwear","Bags","Shoes"].filter(c=>personalCategories.has(c)).map(c=>({label:c,href:"/shop-for-yourself?audience=women&category="+encodeURIComponent(c)+"#browse-finds"}))
 ].slice(0,7);
 return <section className="hc-cro-discovery hm-shell" aria-label="Discover more on Herocon">
  <div className="hc-cro-trust"><div><Icon kind="free"/><span><strong>Free catalogue access</strong><small>Browse without an account</small></span></div><div><Icon kind="source"/><span><strong>Original marketplace links</strong><small>Go straight to the source</small></span></div><div><Icon kind="price"/><span><strong>Reference prices in GBP</strong><small>Compare before delivery and fees</small></span></div></div>
  <div className="hc-cro-discovery-tools">
   <form className="hc-cro-home-search" action="/search" role="search" data-cro-event="catalogue_search"><label htmlFor="hc-cro-home-query">Find a product for your business</label><div><Icon kind="discover"/><input id="hc-cro-home-query" name="q" type="search" placeholder="Search dresses, jewellery, home décor…" required maxLength={160}/><button type="submit">Search <ArrowIcon direction="right"/></button></div></form>
   <div className="hc-cro-category-links"><h2>Browse by category</h2><nav aria-label="Featured catalogue categories">{options.map(c=><Link key={c.href} href={c.href} prefetch={false} data-cro-event="category_select">{c.label}<ArrowIcon direction="right"/></Link>)}{men.length>0&&<Link href="/shop-for-yourself?audience=men#browse-finds" data-cro-event="home_personal" prefetch={false}>Men’s edit <ArrowIcon direction="right"/></Link>}</nav></div>
  </div>
  <div className="hc-cro-discovery-links">{business.some(p=>Boolean(p.collectedAt))&&<Link href="/search?sort=newest" data-cro-event="home_business" prefetch={false}>Recently added <ArrowIcon direction="right"/></Link>}<Link href="/shop-for-yourself#browse-finds" data-cro-event="home_personal" prefetch={false}>Browse personal finds <ArrowIcon direction="right"/></Link></div>
 </section>
}
export function HowHeroconWorks(){
 const steps=[{kind:"discover",title:"Discover",text:"Explore products from China’s leading marketplaces."},{kind:"explore",title:"Explore",text:"View product information, reference prices and original listings."},{kind:"source",title:"Source",text:"Visit the original marketplace or use an independent purchasing agent."}] as const;
 return <section className="hc-cro-how hm-shell" aria-labelledby="hc-cro-how-title"><header><div><h2 id="hc-cro-how-title">How Herocon works</h2><p>From your next find to the original source.</p></div><Link href="/how-it-works" prefetch={false}>Read the sourcing guide <ArrowIcon direction="right"/></Link></header><ol>{steps.map((s,i)=><li key={s.kind}><span className="hc-cro-step-icon"><Icon kind={s.kind}/></span><div><small>0{i+1}</small><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol><p className="hc-cro-how-note">Herocon is a discovery platform, not the seller. Confirm availability, authenticity, delivery and total cost with the marketplace or agent before ordering.</p></section>
}
