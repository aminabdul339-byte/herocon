"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
export default function HomeFeaturedRail({children}:{children:ReactNode}){
 const rail=useRef<HTMLDivElement>(null);
 const [overflow,setOverflow]=useState(false),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
 useEffect(()=>{
  const el=rail.current;if(!el)return;
  const pref=window.matchMedia("(prefers-reduced-motion: reduce)");
  const measure=()=>{setOverflow(el.scrollWidth>el.clientWidth+3);setReduced(pref.matches)};
  measure();
  const ro=typeof ResizeObserver==="function"?new ResizeObserver(measure):null;
  ro?.observe(el);window.addEventListener("resize",measure);pref.addEventListener?.("change",measure);
  return()=>{ro?.disconnect();window.removeEventListener("resize",measure);pref.removeEventListener?.("change",measure)};
 },[]);
 useEffect(()=>{
  const el=rail.current;if(!el||paused||reduced||!overflow||!("IntersectionObserver" in window))return;
  let visible=false,direction=1;
  const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting)},{threshold:.5});
  io.observe(el);
  const timer=window.setInterval(()=>{
   if(!visible||document.hidden||el.matches(":focus-within"))return;
   const max=el.scrollWidth-el.clientWidth;
   if(el.scrollLeft>=max-4)direction=-1;else if(el.scrollLeft<=4)direction=1;
   const first=el.firstElementChild?.getBoundingClientRect().width||el.clientWidth/2;
   el.scrollBy({left:direction*(first+10),behavior:"smooth"});
  },5500);
  return()=>{window.clearInterval(timer);io.disconnect()};
 },[paused,reduced,overflow]);
 return <div className="hc-home-showcase">
  <div ref={rail} className="hm-featured-grid hc-premium-featured-grid hc-home-showcase-rail" onPointerDown={()=>setPaused(true)} onTouchStart={()=>setPaused(true)} onMouseEnter={()=>setPaused(true)} onFocusCapture={()=>setPaused(true)} onWheel={()=>setPaused(true)}>{children}</div>
  {overflow&&!reduced&&<button className="hc-home-showcase-control" type="button" onClick={()=>setPaused(v=>!v)} aria-label={paused?"Play automatic product scrolling":"Pause automatic product scrolling"}>{paused?"Play":"Pause"} showcase</button>}
 </div>;
}
