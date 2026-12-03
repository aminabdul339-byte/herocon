"use client";
import {useEffect,useRef} from "react";

function useHomeScrollMotion(){
 const sceneRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const home=sceneRef.current?.closest<HTMLElement>(".hm-home");
  const hero=home?.querySelector<HTMLElement>(".hd-studio");
  const edit=home?.querySelector<HTMLElement>(".hm-featured");
  if(!home||!hero||!edit)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const targets=Array.from(home.querySelectorAll<HTMLElement>(".hm-featured-heading, .hm-featured-grid > .hc-product-card, .hm-featured-empty, .hm-bottom"));
  let frame=0;
  let observer:IntersectionObserver|undefined;
  let resizeObserver:ResizeObserver|undefined;
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const ease=(n:number)=>n*n*(3-2*n);
  const paint=()=>{
   frame=0;
   const viewport=window.innerHeight;
   const rect=hero.getBoundingClientRect();
   const progress=ease(clamp(-rect.top/Math.max(1,rect.height*.82)));
   const entry=ease(clamp((viewport-edit.getBoundingClientRect().top)/(viewport*.55)));
   const compact=window.innerWidth<=700;
   home.style.setProperty("--hc-hero-drift",`${progress*(compact?16:44)}px`);
   home.style.setProperty("--hc-copy-drift",`${progress*(compact?-6:-18)}px`);
   home.style.setProperty("--hc-edit-lift",`${(1-entry)*(compact?10:24)}px`);
   home.style.setProperty("--hc-edit-sheet",String(.35+.65*entry));
  };
  const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(paint)};
  const stop=()=>{
   window.removeEventListener("scroll",schedule);
   window.removeEventListener("resize",schedule);
   if(frame)window.cancelAnimationFrame(frame);
   frame=0;
   observer?.disconnect();
   resizeObserver?.disconnect();
   delete home.dataset.hcScroll;
   for(const name of ["--hc-hero-drift","--hc-copy-drift","--hc-edit-lift","--hc-edit-sheet"])home.style.removeProperty(name);
   targets.forEach(el=>{delete el.dataset.hcReveal;el.style.removeProperty("--hc-reveal-delay")});
  };
  const start=()=>{
   stop();
   if(media.matches)return;
   paint();
   if("IntersectionObserver" in window){
    observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
      const el=entry.target as HTMLElement;
      el.dataset.hcReveal="shown";
      observer?.unobserve(el);
     }
    },{threshold:0.08,rootMargin:"0px 0px 24px 0px"});
    const columns=window.innerWidth<=700?2:4;
    let cardIndex=0;
    for(const el of targets){
     const isCard=el.classList.contains("hc-product-card");
     if(isCard)el.style.setProperty("--hc-reveal-delay",`${(cardIndex++%columns)*70}ms`);
     if(el.getBoundingClientRect().top<window.innerHeight){
      el.dataset.hcReveal="shown";
     }else{
      el.dataset.hcReveal="waiting";
      observer.observe(el);
     }
    }
   }
   home.dataset.hcScroll="active";
   window.addEventListener("scroll",schedule,{passive:true});
   window.addEventListener("resize",schedule,{passive:true});
   if("ResizeObserver" in window){
    resizeObserver=new ResizeObserver(schedule);
    resizeObserver.observe(hero);
    resizeObserver.observe(edit);
   }
  };
  start();
  media.addEventListener("change",start);
  return ()=>{media.removeEventListener("change",start);stop()};
 },[]);
 return sceneRef;
}
import Link from "next/link";
type Card={id:string;title:string;marketplace:string;image:string;price:string;position:number};
export default function DiscoveryMotion({cards}:{cards:Card[]}){
 const sceneRef=useHomeScrollMotion();
 return <div className="hd-scene" ref={sceneRef}>
  <div className="hd-orbit" aria-hidden="true"/>
  {cards.map(card=><Link key={card.id} prefetch={false} href={"/product/"+encodeURIComponent(card.id)} className={"hd-float hd-float-"+card.position} aria-label={"Explore "+card.title+" on Herocon"}>
    <div className="hd-card-photo"><img src={card.image} alt={card.title} width={360} height={280} loading={card.position<3?"eager":"lazy"} decoding="async" referrerPolicy="no-referrer"/></div>
    <div className="hd-card-meta"><span>{card.title}</span><div className="hd-card-price"><b>{card.price}</b><small>{card.marketplace} · reference price</small></div></div>
  </Link>)}
  <Link href="/search" className="hd-source-pill"><i aria-hidden="true"/>Discover the original source</Link>
 </div>;
}
