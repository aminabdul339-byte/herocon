import {ArrowIcon} from "@/components/ArrowIcon";
import Link from "next/link";
import {Suspense} from "react";
import {CatalogueGridSkeleton} from "@/components/CatalogueLoading";
import InfiniteCatalogue from "@/components/InfiniteCatalogue";
import {personalBrowse,personalCards,PER_PAGE,genderName,type Audience,type Filters} from "@/lib/personal-browse";
import {ShopAudienceIcon} from "@/components/ShopIcons";
import {ratesDisclosure,type ShopFxRates} from "@/lib/shop-price";
import {type PersonalShopProduct} from "@/lib/personal-shop";

export default async function ShopForYourself({filters,rates}:{filters:Filters;rates:Promise<ShopFxRates>}){
 const {audience,sort,available,everything,category,clothingCategories,clothingActive,primaryCategories,query,matching}=await personalBrowse(filters);
 const pageCount=Math.max(1,Math.ceil(matching.length/PER_PAGE));
 const page=Math.min(pageCount,Math.max(1,filters.page));
 const visible=matching.slice((page-1)*PER_PAGE,page*PER_PAGE);

 function href(changes:Partial<Filters>){
  const p:Filters={...filters,...changes};
  const q=new URLSearchParams();
  q.set("audience",p.audience);
  if(p.category&&p.category!=="All")q.set("category",p.category);
  if(p.q)q.set("q",p.q);
  if(p.sort!=="featured")q.set("sort",p.sort);
  if(p.page>1)q.set("page",String(p.page));
  return "/shop-for-yourself?"+q.toString()+"#browse-finds";
 }
 return <section id="browse-finds" className="hc-self-listing hc-self-wrap hc-personal-catalogue" aria-labelledby="hc-self-listing-title">
  <div className="hc-personal-catalogue-intro">
    <div>
      <p className="hc-self-eyebrow">THE PERSONAL EDIT <span className="hc-personal-kicker-mark">/</span> {audience==="women"?"WOMEN":"MEN"}</p>
      <h1 id="hc-self-listing-title">Shop for <em>{audience==="women"?"women.":"men."}</em></h1>
      <p>{audience==="women"?"Clothing, handbags, jewellery, shoes and accessories — all with original marketplace links.":"Clothing, footwear and accessories — curated from original marketplace sources."}</p>
    </div>
    <nav className="hc-personal-audience" aria-label="Choose who to shop for">
      {(["women","men"] as const).map(option=><Link key={option} href={href({audience:option,category:"All",q:"",page:1,sort:"featured"})} className={audience===option?"is-active":""} aria-current={audience===option?"page":undefined}>
        <span className="hc-personal-audience-title"><ShopAudienceIcon audience={option}/><strong>{option==="women"?"Shop women":"Shop men"}</strong></span><small>{available(option).length.toLocaleString("en-GB")} finds</small>
      </Link>)}
    </nav>
  </div>
  <div className="hcs-personal-results">
  {<form className="hc-personal-catalogue-search" role="search" action="/shop-for-yourself#browse-finds" method="get">
    <input name="audience" type="hidden" value={audience}/>
    {category!=="All"&&<input name="category" type="hidden" value={category}/>}
    {sort==="name"&&<input name="sort" type="hidden" value="name"/>}
    <label htmlFor="hc-personal-catalogue-query" className="hc-self-sr-only">Search products</label>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/></svg>
    <input id="hc-personal-catalogue-query" type="search" name="q" defaultValue={filters.q} placeholder="Search products…" />
    <button type="submit">Search <span aria-hidden="true"><ArrowIcon direction="right"/></span></button>
  </form>}
  <div className="hc-personal-category-heading"><span>SHOP BY CATEGORY</span><span>{everything.length.toLocaleString("en-GB")} {audience==="women"?"women’s":"men’s"} finds</span></div>
  <div className="hc-personal-category-navigation">
    <nav className="hc-personal-category-primary" aria-label={"Browse "+genderName[audience]+" categories"}>
      {primaryCategories.map(cat=>{
        const active=cat==="Clothing"?clothingActive:category===cat;
        return <Link key={cat} className={active?"is-active":undefined} href={href({category:cat,page:1})} aria-current={category===cat?"page":undefined} aria-label={cat==="Clothing"?"Browse clothing categories":undefined}>
          {cat==="All"?"All products":cat}
          {cat==="Clothing"&&<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={clothingActive?"m4 10 4-4 4 4":"m4 6 4 4 4-4"}/></svg>}
        </Link>;
      })}
    </nav>
    {clothingActive&&<nav className="hc-personal-category-secondary" aria-label="Clothing subcategories">
      {["Clothing",...clothingCategories].map(cat=><Link key={cat} href={href({category:cat,page:1})} className={category===cat?"is-active":undefined} aria-current={category===cat?"page":undefined}>{cat==="Clothing"?"All clothing":cat}</Link>)}
    </nav>}
  </div>
  <div className="hc-self-results-caption hc-personal-catalogue-meta">
    <span><strong>{matching.length.toLocaleString("en-GB")} products</strong>{category!=="All"?" · "+category:""}{query?' · Search: "'+filters.q.trim()+'"':""}</span>
    <details className="hc-personal-sort" key={sort}>
      <summary aria-label="Sort products">{sort==="name"?"Name A–Z":"Featured"}<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m4 6 4 4 4-4"/></svg></summary>
      <div className="hc-personal-sort-menu">
        <Link href={href({sort:"featured",page:1})} aria-current={sort==="featured"?"page":undefined}>Featured</Link>
        <Link href={href({sort:"name",page:1})} aria-current={sort==="name"?"page":undefined}>Name A–Z</Link>
      </div>
    </details>
  </div>
  {visible.length?
    <Suspense key={JSON.stringify([audience,category,query,sort,page])} fallback={<CatalogueGridSkeleton personal/>}><PersonalGrid visible={visible} rates={rates} audience={audience} page={page} total={matching.length} filters={{audience,category,q:filters.q,sort}}/></Suspense>:
    <div className="hc-self-empty"><strong>No matching finds.</strong><p>Try another search or explore the full collection.</p><Link href={href({category:"All",q:"",sort:"featured",page:1})}>View all products</Link></div>}
  <Suspense fallback={<p className="hc-self-table-note">* All prices shown are indicative GBP estimates.</p>}><RateNote rates={rates}/></Suspense>
  </div>
 </section>;
}

async function PersonalGrid({visible,rates,audience,page,total,filters}:{visible:PersonalShopProduct[];rates:Promise<ShopFxRates>;audience:Audience;page:number;total:number;filters:Record<string,string>}){
 const [initial,fx]=await Promise.all([personalCards(visible),rates]);
 return <InfiniteCatalogue kind="personal" initial={initial} rates={fx} audience={audience} initialPage={page} total={total} filters={filters}/>;
}
async function RateNote({rates}:{rates:Promise<ShopFxRates>}){
 return <p className="hc-self-table-note">* All prices shown are GBP estimates. {ratesDisclosure(await rates)} Original listings are independently hosted. Availability, authenticity, brand permissions, delivery and fees are not guaranteed; Herocon checkout is not live.</p>;
}
