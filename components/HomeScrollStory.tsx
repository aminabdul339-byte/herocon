"use client";
import {useEffect,useRef,type ReactNode} from "react";

export default function HomeScrollStory({hero,children}:{hero:ReactNode;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 const pin=useRef<HTMLDivElement>(null);
 const sheet=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const story=root.current, stage=pin.current, panel=sheet.current;
  if(!story||!stage||!panel)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const header=story.closest(".hm-home")?.querySelector<HTMLElement>(".sc-header");
  const cards=Array.from(panel.querySelectorAll<HTMLElement>(".hm-featured-grid > *"));
  let raf=0;
  let observer:ResizeObserver|undefined;
  let intersection:IntersectionObserver|undefined;
  let stickyTop=0,stageHeight=0,headerHeight=0,lastProgress=-1;
  const clamp=(x:number)=>Math.min(1,Math.max(0,x));
  const paint=()=>{
   raf=0;
   const viewport=window.innerHeight;
   const start=Math.min(viewport-12,stickyTop+stageHeight+24);
   const distance=Math.min(viewport*.56,420,Math.max(100,start-headerHeight-28));
   const p=clamp((start-panel.getBoundingClientRect().top)/distance);
   if(p===lastProgress)return;
   lastProgress=p;
   const e=p*p*(3-2*p);
   story.style.setProperty("--hcs-scale",String(1-.085*e));
   story.style.setProperty("--hcs-drift",(-34*e)+"px");
   story.style.setProperty("--hcs-dim",String(1-.25*e));
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint)};
  const measure=()=>{
   stageHeight=stage.offsetHeight;
   headerHeight=header?.offsetHeight||0;
   stickyTop=Math.min(headerHeight+8,window.innerHeight-stageHeight-16);
   story.style.setProperty("--hcs-pin-top",stickyTop+"px");
   schedule();
  };
  const stop=()=>{
   window.removeEventListener("scroll",schedule);
   window.removeEventListener("resize",measure);
   if(raf)cancelAnimationFrame(raf);
   raf=0;lastProgress=-1;
   observer?.disconnect();intersection?.disconnect();
   delete story.dataset.hcsMotion;
   for(const key of ["--hcs-pin-top","--hcs-scale","--hcs-drift","--hcs-dim"])story.style.removeProperty(key);
   cards.forEach(card=>{delete card.dataset.hcsCard;card.style.removeProperty("--hcs-delay")});
  };
  const start=()=>{
   stop();
   if(motion.matches)return;
   story.dataset.hcsMotion="on";
   measure();
   window.addEventListener("scroll",schedule,{passive:true});
   window.addEventListener("resize",measure,{passive:true});
   if("ResizeObserver" in window){
    observer=new ResizeObserver(measure);observer.observe(stage);
    if(header)observer.observe(header);
   }
   if("IntersectionObserver" in window){
    intersection=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
      const card=entry.target as HTMLElement;
      card.dataset.hcsCard="visible";intersection?.unobserve(card);
     }
    },{threshold:.08});
    cards.forEach((card,i)=>{
     card.style.setProperty("--hcs-delay",(i%(window.innerWidth<=760?2:4))*35+"ms");
     if(card.getBoundingClientRect().top>=window.innerHeight){
      card.dataset.hcsCard="waiting";intersection?.observe(card);
     }else card.dataset.hcsCard="visible";
    });
   }
  };
  start();motion.addEventListener("change",start);
  return()=>{motion.removeEventListener("change",start);stop()};
 },[]);
 return <div ref={root} className="hcs-story">
  <div ref={pin} className="hcs-pin">{hero}</div>
  <div ref={sheet} className="hcs-sheet">{children}</div>
 </div>;
}
