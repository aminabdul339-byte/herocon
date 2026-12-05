"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {getCatalogueReturn} from "@/components/CatalogueReturnRestoration";

const cardSelector=".sc-results-grid > .hc-product-card,.hc-personal-grid > .hc-product-card,.featured-grid > .hc-product-card,.catalogue-grid > .hc-product-card,.hc-plan-grid > .hc-plan-card,.hc-discovery-edits > .hc-discovery-edit";
const editorialSelector=".hc-self-note,.hc-personal-related-heading,.section-head,.hc-contact-panel,.hc-plan-heading,.hc-legal-section > h2,.hc-sourcing-guide section[aria-labelledby] > div > h2,.hc-sourcing-guide section[aria-labelledby] > div > div:first-child > h2";
const safePath=(path:string)=>path!=="/"&&!/^\/(admin|owner|pilot|demo|preview|enrichment|trial-order|payments)(\/|$)/.test(path);
function pairFor(main:HTMLElement,path:string):[HTMLElement,HTMLElement]|null{
 const selectors=path==="/search"?[".sc-catalogue-intro",".sc-catalogue-layout"]:path==="/shop-for-yourself"?[".hc-personal-catalogue-intro",".hcs-personal-results"]:path.startsWith("/seller/")?[".seller-hero",".seller-feature"]:path==="/how-it-works"?["section[aria-labelledby='sourcing-story-heading']","section[aria-labelledby='delivery-story-heading']"]:null;
 if(!selectors)return null;
 const a=main.querySelector<HTMLElement>(selectors[0]),b=main.querySelector<HTMLElement>(selectors[1]);
 return a&&b&&a.parentElement===b.parentElement?[a,b]:null;
}

export default function SiteScrollMotion(){
 const pathname=usePathname();
 useEffect(()=>{
  if(!safePath(pathname))return;
  const returning=Boolean(getCatalogueReturn())&&(pathname==="/search"||pathname==="/shop-for-yourself");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let main:HTMLElement|null=null;
  let pair:[HTMLElement,HTMLElement]|null=null;
  let parent:HTMLElement|null=null;
  let heroText:HTMLElement[]=[];
  let header:HTMLElement|null=null;
  let pinTop=0,frame=0,scanFrame=0,stageHeight=0,lastProgress=-1;
  let lastFades:number[]=[];
  let io:IntersectionObserver|undefined,ro:ResizeObserver|undefined,mo:MutationObserver|undefined;
  const seen=new WeakSet<HTMLElement>();
  const marked=new Set<HTMLElement>();
  const animations=new Map<HTMLElement,Animation>();
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const play=(el:HTMLElement,delay=0)=>{
   if(returning||document.documentElement.dataset.hcCatalogueRestoring||typeof el.animate!=="function"||el.matches(":focus-within"))return;
   const compact=window.innerWidth<=760;
   const photo=el.matches(".hc-product-card")?el.querySelector<HTMLElement>(".hc-image-wrap img"):null;
   const target=photo||el;
   const anim=target.animate(photo?[{opacity:.90,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}]:[{opacity:.82,transform:"translateY("+(compact?8:16)+"px)"},{opacity:1,transform:"translateY(0)"}],{duration:photo?230:compact?360:480,delay:photo?Math.min(delay,45):delay,easing:"cubic-bezier(.22,1,.36,1)"});
   animations.set(el,anim);
   anim.onfinish=anim.oncancel=()=>animations.delete(el);
  };
  const paint=()=>{
   frame=0;
   if(!pair)return;
   const [hero,sheet]=pair;
   const headerBottom=header?.getBoundingClientRect().bottom||0;
   const start=Math.min(window.innerHeight-12,pinTop+stageHeight+12);
   const distance=Math.max(75,Math.min(320,window.innerHeight*.45,start-headerBottom-16));
   const sheetTop=sheet.getBoundingClientRect().top;
   const p=clamp((start-sheetTop)/distance);
   // Fade whole text blocks before the foreground sheet crosses their glyphs.
   // Read geometry first; opacity never changes the layout or scroll position.
   const fades=heroText.map(el=>clamp((sheetTop-el.getBoundingClientRect().bottom-8)/64));
   heroText.forEach((el,i)=>{if(lastFades[i]!==fades[i])el.style.setProperty("--hcs-text-opacity",String(fades[i]*fades[i]*(3-2*fades[i])))});
   lastFades=fades;
   if(p===lastProgress)return;
   lastProgress=p;
   const e=p*p*(3-2*p);
   hero.style.setProperty("--hcs-route-scale",String(1-.065*e));
   hero.style.setProperty("--hcs-route-y",(-22*e)+"px");
   hero.style.setProperty("--hcs-route-opacity",String(1-.18*e));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  const measure=()=>{
   if(!pair)return;
   stageHeight=pair[0].offsetHeight;
   pinTop=Math.min((header?.offsetHeight||0)+8,window.innerHeight-stageHeight-12);
   pair[0].style.setProperty("--hcs-route-top",pinTop+"px");
   schedule();
  };
  const clearPair=()=>{
   ro?.disconnect();
   for(const el of heroText){delete el.dataset.hcsText;el.style.removeProperty("--hcs-text-opacity")}
   heroText=[];lastFades=[];lastProgress=-1;
   if(pair){
    const [hero,sheet]=pair;
    delete hero.dataset.hcsRouteHero;delete sheet.dataset.hcsRouteSheet;
    for(const k of ["--hcs-route-top","--hcs-route-scale","--hcs-route-y","--hcs-route-opacity"])hero.style.removeProperty(k);
    if(pathname.startsWith("/seller/")||pathname==="/how-it-works"){
     for(const el of Array.from(parent?.children||[]))if(el instanceof HTMLElement)delete el.dataset.hcsRouteAfter;
    }
   }
   if(parent)delete parent.dataset.hcsRouteStory;
   pair=null;parent=null;
  };
  const scan=()=>{
   scanFrame=0;
   if(reduced.matches)return;
   const next=document.querySelector<HTMLElement>(".hc-site > main");
   if(!next)return;
   if(main!==next){clearPair();main=next;header=main.querySelector<HTMLElement>(".sc-header")}
   const nextPair=pairFor(main,pathname);
   if(nextPair&&(pair?.[0]!==nextPair[0]||pair?.[1]!==nextPair[1])){
    clearPair();pair=nextPair;parent=pair[0].parentElement;
    if(parent)parent.dataset.hcsRouteStory="on";
    pair[0].dataset.hcsRouteHero="on";pair[1].dataset.hcsRouteSheet="on";
    heroText=Array.from(pair[0].querySelectorAll<HTMLElement>("h1,h2,p")).filter(el=>!el.closest("form,button,a,nav"));
    heroText.forEach(el=>{el.dataset.hcsText="on"});
    if(pathname.startsWith("/seller/")||pathname==="/how-it-works"){
     for(let el=pair[1].nextElementSibling;el;el=el.nextElementSibling)if(el instanceof HTMLElement)el.dataset.hcsRouteAfter="on";
    }
    measure();
    if("ResizeObserver" in window){ro=new ResizeObserver(measure);ro.observe(pair[0]);if(header)ro.observe(header)}
   }
   const browsing=/^\/(search|shop-for-yourself|seller|product|how-it-works|membership)(\/|$)/.test(pathname)&&!/^\/membership\//.test(pathname);
   const heading=main.querySelector<HTMLElement>("h1");
   if(heading&&!seen.has(heading)){
    seen.add(heading);
    if(!returning&&!pair&&heading.getBoundingClientRect().top<window.innerHeight&&heading.getBoundingClientRect().bottom>0&&typeof heading.animate==="function"){
     const anim=heading.animate([{opacity:.85,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration:380,easing:"cubic-bezier(.22,1,.36,1)"});
     animations.set(heading,anim);anim.onfinish=anim.oncancel=()=>animations.delete(heading);
    }
   }
   if(returning)return;
   const candidates=main.querySelectorAll<HTMLElement>(browsing?cardSelector+","+editorialSelector:editorialSelector);
   for(const el of candidates){
    if(seen.has(el))continue;
    seen.add(el);
    // Never animate a restored catalogue. Fresh reveals move only the image, not card geometry.
    if(returning)continue;
    const rect=el.getBoundingClientRect();
    if(rect.top>=window.innerHeight&&io){
     marked.add(el);io.observe(el);
    }
   }
  };
  const requestScan=()=>{if(!scanFrame)scanFrame=requestAnimationFrame(scan)};
  const finishFocus=(event:FocusEvent)=>{
   const target=event.target;
   if(!(target instanceof HTMLElement))return;
   for(const [el,anim] of animations)if(el.contains(target))anim.cancel();
  };
  const stop=()=>{
   window.removeEventListener("scroll",schedule);window.removeEventListener("resize",measure);
   document.removeEventListener("focusin",finishFocus);
   mo?.disconnect();io?.disconnect();clearPair();
   if(frame)cancelAnimationFrame(frame);if(scanFrame)cancelAnimationFrame(scanFrame);
   frame=0;scanFrame=0;
   for(const anim of animations.values())anim.cancel();
   animations.clear();marked.clear();main=null;header=null;
  };
  const start=()=>{
   stop();if(reduced.matches)return;
   if("IntersectionObserver" in window)io=new IntersectionObserver(entries=>{
    let i=0;
    for(const entry of entries)if(entry.isIntersecting){
     const el=entry.target as HTMLElement;
     io?.unobserve(el);marked.delete(el);play(el,Math.min(i++,3)*55);
    }
   },{threshold:.10,rootMargin:"0px 0px 0px 0px"});
   scan();
   const site=document.querySelector(".hc-site");
   if(site){mo=new MutationObserver(records=>{
    if(records.some(record=>Array.from(record.addedNodes).some(node=>node instanceof HTMLElement&&(node.matches("main,"+cardSelector+","+editorialSelector)||node.querySelector("main,"+cardSelector+","+editorialSelector)))))requestScan();
   });mo.observe(site,{childList:true,subtree:true})}
   window.addEventListener("scroll",schedule,{passive:true});
   window.addEventListener("resize",measure,{passive:true});
   document.addEventListener("focusin",finishFocus);
  };
  start();reduced.addEventListener("change",start);
  return()=>{reduced.removeEventListener("change",start);stop()};
 },[pathname]);
 return null;
}
