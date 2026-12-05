"use client";
import {useEffect} from "react";

export const CATALOGUE_RETURN="heroconCatalogueReturnV2";
export type ReturnPoint={route:string;key:string;id:string;product:string;top:number;y:number};
export const catalogueRoute=()=>location.pathname+location.search+location.hash;
export function getCatalogueReturn():ReturnPoint|undefined{
 if(typeof window==="undefined")return;
 const p=history.state?.[CATALOGUE_RETURN] as ReturnPoint|undefined;
 return p&&p.route===catalogueRoute()?p:undefined;
}
export default function CatalogueReturnRestoration(){
 useEffect(()=>{
  let timer:number|undefined;
  let prior:ScrollRestoration|undefined;
  function cancel(){
   if(timer!==undefined){window.clearTimeout(timer);timer=undefined;}
   if(prior!==undefined){history.scrollRestoration=prior;prior=undefined;}
  }
  function restore(){
   cancel();
   const p=getCatalogueReturn();
   if(!p||!Number.isFinite(p.y)||!Number.isFinite(p.top))return;
   prior=history.scrollRestoration;
   history.scrollRestoration="manual";
   const start=performance.now();let foundAt:number|undefined;
   function attempt(){
    if(catalogueRoute()!==p!.route){cancel();return;}
    const grid=document.querySelector(".sc-results-grid[data-catalogue-key],.hc-personal-grid[data-catalogue-key]");
    const links=grid?.querySelectorAll<HTMLAnchorElement>("a.hc-card-photo-link");
    const card=grid?.getAttribute("data-catalogue-key")===p!.key
     ?Array.from(links||[]).find(a=>a.pathname+a.search===p!.product)?.closest(".hc-product-card"):undefined;
    const elapsed=performance.now()-start;
    if(card){
     if(foundAt===undefined)foundAt=performance.now();
     const y=Math.max(0,window.scrollY+card.getBoundingClientRect().top-p!.top);
     if(Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,behavior:"instant"});
     if(performance.now()-foundAt>=800||elapsed>=8000){cancel();return;}
    }else if(elapsed>=8000){if(grid?.getAttribute("data-catalogue-key")===p!.key)window.scrollTo({top:p!.y,behavior:"instant"});cancel();return;}
    timer=window.setTimeout(attempt,60);
   }
   timer=window.setTimeout(attempt,40);
  }
  window.addEventListener("popstate",restore);
  window.addEventListener("pointerdown",cancel,{passive:true});
  window.addEventListener("touchstart",cancel,{passive:true});
  window.addEventListener("wheel",cancel,{passive:true});
  window.addEventListener("keydown",cancel);
  return()=>{cancel();window.removeEventListener("popstate",restore);window.removeEventListener("pointerdown",cancel);window.removeEventListener("touchstart",cancel);window.removeEventListener("wheel",cancel);window.removeEventListener("keydown",cancel);};
 },[]);
 return null;
}
