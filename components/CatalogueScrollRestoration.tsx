"use client";
import {useEffect} from "react";
import {RETURN_KEY,catalogueRoute} from "@/components/CatalogueSnapshot";

const KEY=RETURN_KEY;
const CARD_LINK=".hc-product-card a.hc-card-photo-link";
type ReturnPoint={route:string;product:string;top:number;y:number;snapshotId:string};
const route=catalogueRoute;
const listing=()=>location.pathname==="/search"
 ?document.querySelector("main.sc-catalogue-page")
 :location.pathname==="/shop-for-yourself"
 ?document.querySelector("main.hc-self-v2:not(.hc-personal-product-page)")
 :null;
const destination=(a:HTMLAnchorElement)=>a.pathname+a.search;

export function installCatalogueScrollRestoration(){
 let timer:number|undefined;
 let previousMode:ScrollRestoration|undefined;
 const cancel=()=>{
  if(timer!==undefined){window.clearTimeout(timer);timer=undefined;}
  if(previousMode!==undefined){history.scrollRestoration=previousMode;previousMode=undefined;}
 };
 const remember=(e:MouseEvent)=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  const a=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[href]"):null;
  const card=a?.closest(".hc-product-card");
  const root=listing();
  if(!a||!card||!root?.contains(card)||a.origin!==location.origin||a.download||a.target&&a.target!=="_self")return;
  if(!/^\/(product|shop-for-yourself)\/[^/]+\/?$/.test(a.pathname))return;
  const point:ReturnPoint={route:route(),product:destination(a),top:card.getBoundingClientRect().top,y:window.scrollY,snapshotId:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)};
  // Merge, never replace, Next's own router history state.
  try{history.replaceState({...history.state,[KEY]:point},"");}catch{}
 };
 const restore=(e:PopStateEvent)=>{
  cancel();
  const p=e.state?.[KEY] as ReturnPoint|undefined;
  if(!p||p.route!==route()||typeof p.product!=="string"||!Number.isFinite(p.top)||!Number.isFinite(p.y))return;
  previousMode=history.scrollRestoration;
  history.scrollRestoration="manual";
  const start=performance.now();
  let firstMatch:number|undefined;
  const attempt=()=>{
   if(route()!==p.route){cancel();return;}
   const root=listing(),elapsed=performance.now()-start;
   const link=root?Array.from(root.querySelectorAll<HTMLAnchorElement>(CARD_LINK)).find(a=>destination(a)===p.product):undefined;
   const card=link?.closest(".hc-product-card");
   if(card){
    if(firstMatch===undefined)firstMatch=performance.now();
    const y=Math.max(0,window.scrollY+card.getBoundingClientRect().top-p.top);
    if(Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,behavior:"instant"});
    // Re-check briefly after navigation while images/layout and browser restoration settle.
    if(performance.now()-firstMatch>=650||elapsed>=8000){cancel();return;}
   }else if(elapsed>=8000){
    if(root)window.scrollTo({top:p.y,behavior:"instant"});
    cancel();return;
   }
   timer=window.setTimeout(attempt,80);
  };
  timer=window.setTimeout(attempt,40);
 };
 // A real user gesture always takes priority over automatic restoration.
 document.addEventListener("click",remember,true);
 window.addEventListener("popstate",restore);
 window.addEventListener("pointerdown",cancel,{passive:true});
 window.addEventListener("touchstart",cancel,{passive:true});
 window.addEventListener("wheel",cancel,{passive:true});
 window.addEventListener("keydown",cancel);
 return ()=>{
  cancel();
  document.removeEventListener("click",remember,true);
  window.removeEventListener("popstate",restore);
  window.removeEventListener("pointerdown",cancel);
  window.removeEventListener("touchstart",cancel);
  window.removeEventListener("wheel",cancel);
  window.removeEventListener("keydown",cancel);
 };
}
export default function CatalogueScrollRestoration(){
 useEffect(()=>installCatalogueScrollRestoration(),[]);
 return null;
}
