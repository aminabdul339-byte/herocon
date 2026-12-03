"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {useCart} from "@/components/CartProvider";
function NavArrow(){return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>;}
export default function Header(){
  const [open,setOpen]=useState(false);
  const pathname=usePathname();
  // Keep the mobile navigation in sync with route and viewport changes.
  useEffect(()=>{setOpen(false);},[pathname]);
  useEffect(()=>{
    const onKeyDown=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};
    const onResize=()=>{if(window.innerWidth>1120)setOpen(false);};
    window.addEventListener("keydown",onKeyDown);
    window.addEventListener("resize",onResize);
    return ()=>{window.removeEventListener("keydown",onKeyDown);window.removeEventListener("resize",onResize);};
  },[]);

  const {count,account}=useCart();
  const showSourcingGuide=pathname!=="/";
  const croHomeEvent=(url:string)=>pathname==="/"?url==="/search"?"home_business":url==="/shop-for-yourself"?"home_personal":url==="/find-product"?"home_finder":undefined:undefined;
  const shopHref="/shop-for-yourself#shop-top";
  const links=[["Source for your business","/search"],["Shop for yourself","/shop-for-yourself"],...(showSourcingGuide?[["How sourcing works","/how-it-works"]]:[]),["Membership","/membership"]];
  return <>
    <header className="sc-header">
      <div className="sc-nav-inner">
        <Link href="/" prefetch={true} className="sc-wordmark" aria-label="Herocon homepage">hero<span>con.</span></Link>
        <nav className="sc-desktop-links" aria-label="Main navigation">
          {links.map(([label,url])=>url==="/shop-for-yourself"?<a data-cro-event={croHomeEvent(url)} key={url} href={shopHref} aria-current={pathname===url?"page":undefined}>{label}</a>:<Link data-cro-event={croHomeEvent(url)} key={url} href={url} prefetch={url==="/search"||url==="/shop-for-yourself"?undefined:false} aria-current={(pathname===url||(url==="/search"&&(pathname.startsWith("/category/")||pathname.startsWith("/product/")||pathname==="/start-a-business")))?"page":undefined}>{label}</Link>)}
        </nav>
        <div className="sc-nav-actions">
          <Link className="hc-cart-nav-link hc-mobile-account-link" href="/account" aria-label={account.status==="authenticated"?"My account":"Sign in or create an account"}>
            <svg className="hc-mobile-nav-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="8" r="3.5"/><path d="M5.3 20c.3-4 2.7-6.1 6.7-6.1s6.4 2.1 6.7 6.1"/></svg>
            <span className="hc-nav-account-label">{account.status==="authenticated"?"My account":"Sign in / Join free"}</span>
          </Link>
          <Link className="hc-cart-nav-link hc-mobile-cart-link" href="/cart" aria-label={"Cart with "+count+" items"}>
            <svg className="hc-mobile-nav-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 5.5h2l2 10.5h11.4l2-8H6.2"/><circle cx="9" cy="19.5" r="1"/><circle cx="18" cy="19.5" r="1"/></svg>
            <span className="hc-nav-cart-label">Cart</span><span className="hc-nav-cart-count">{count}</span>
          </Link>
          <Link className="sc-nav-cta" href="/find-product" data-cro-event={croHomeEvent("/find-product")}>Product Finder <NavArrow/></Link>
          <button type="button" className="sc-mobile-toggle" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="sc-mobile-menu" onClick={()=>setOpen(!open)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      {open&&<nav id="sc-mobile-menu" className="sc-mobile-menu" aria-label="Mobile navigation">{links.map(([label,url])=>url==="/shop-for-yourself"?<a data-cro-event={croHomeEvent(url)} key={url} href={shopHref} aria-current={pathname===url?"page":undefined} onClick={()=>setOpen(false)}>{label}<NavArrow/></a>:<Link data-cro-event={croHomeEvent(url)} key={url} href={url} aria-current={(pathname===url||(url==="/search"&&(pathname.startsWith("/category/")||pathname.startsWith("/product/")||pathname==="/start-a-business")))?"page":undefined} onClick={()=>setOpen(false)}>{label}<NavArrow/></Link>)}<Link data-cro-event={croHomeEvent("/find-product")} href="/find-product" onClick={()=>setOpen(false)}>Product Finder <NavArrow/></Link><Link href="/cart" onClick={()=>setOpen(false)}>Cart ({count}) <NavArrow/></Link><Link href="/account" onClick={()=>setOpen(false)}>{account.status==="authenticated"?"My account":"Sign in / Join free"} <NavArrow/></Link></nav>}
    </header>
  </>;
}
