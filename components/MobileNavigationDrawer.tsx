"use client";
import Link from "next/link";
import {useEffect,useRef} from "react";

type Entry={label:string;href:string;active?:boolean;native?:boolean;icon:"home"|"business"|"shop"|"search"|"help"|"account"|"cart"};
function MenuIcon({name}:{name:Entry["icon"]|"close"|"chevron"}){
 const paths:Record<Entry["icon"]|"close"|"chevron",string>={
 home:"M3 10 12 3l9 7v10h-6v-6H9v6H3z",business:"M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v3h4v-3",shop:"M5 8h14l2 13H3z M8 9V7a4 4 0 0 1 8 0v2",search:"M15.5 15.5 21 21 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",help:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2 M12 18h.01",account:"M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",cart:"M2 4h3l3 12h11l3-9H6 M10 20h.01 M18 20h.01",close:"M6 6l12 12M18 6 6 18",chevron:"m9 6 6 6-6 6"};
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
export default function MobileNavigationDrawer({open,onClose,entries,accountLabel,count}:{open:boolean;onClose:()=>void;entries:Entry[];accountLabel:string;count:number}){
 const dialog=useRef<HTMLDialogElement>(null);
 const closeButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;
  if(open){
   if(!el.open)el.showModal();
   closeButton.current?.focus({preventScroll:true});
  }else if(el.open){
   const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   if(reduced){el.close();return;}
   const timer=window.setTimeout(()=>{if(el.open)el.close()},280);
   return()=>window.clearTimeout(timer);
  }
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const html=document.documentElement,old=html.style.overflow;
  html.style.overflow="hidden";
  return()=>{html.style.overflow=old};
 },[open]);
 return <dialog ref={dialog} id="sc-mobile-menu" className="hc-mobile-drawer" aria-labelledby="hc-mobile-drawer-title" data-state={open?"open":"closing"} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}}>
  <div className="hc-mobile-drawer-header">
   <h2 id="hc-mobile-drawer-title" className="hc-drawer-wordmark" aria-label="Herocon menu">hero<span>con.</span></h2>
   <button ref={closeButton} type="button" className="hc-mobile-drawer-close" aria-label="Close menu" onClick={onClose}><MenuIcon name="close"/></button>
  </div>
  <nav aria-label="Mobile navigation" className="hc-mobile-drawer-links">
   {entries.map(entry=>{
    const content=<><span className="hc-drawer-icon" data-icon={entry.icon}><MenuIcon name={entry.icon}/></span><span>{entry.label}</span></>;
    return entry.native?<a key={entry.href} href={entry.href} aria-current={entry.active?"page":undefined} onClick={onClose}>{content}</a>:<Link key={entry.href} href={entry.href} aria-current={entry.active?"page":undefined} onClick={onClose}>{content}</Link>;
   })}
  </nav>
  <div className="hc-mobile-drawer-bottom">
   <Link href="/cart" className="hc-drawer-cart" onClick={onClose} aria-label={"Shopping cart, "+count+" items"}><span className="hc-drawer-icon" data-icon="cart"><MenuIcon name="cart"/></span><span>Shopping cart</span><span className="hc-drawer-cart-count">{count}</span></Link>
   <Link href="/account" className="hc-drawer-account" onClick={onClose}><span className="hc-drawer-icon" data-icon="account"><MenuIcon name="account"/></span><span className="hc-drawer-account-copy"><strong>{accountLabel}</strong><small>Your Herocon space</small></span></Link>
  </div>
 </dialog>;
}
