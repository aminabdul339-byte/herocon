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
  let frame=0,timeout=0;
  let prior:ScrollRestoration|undefined;
  const root=document.documentElement;
  function cancel(){
   if(frame)cancelAnimationFrame(frame);frame=0;
   if(timeout)window.clearTimeout(timeout);timeout=0;
   delete root.dataset.hcCatalogueRestoring;
   if(prior!==undefined){history.scrollRestoration=prior;prior=undefined;}
  }
  function restore(){
   cancel();
   const p=getCatalogueReturn();
   if(!p||!Number.isFinite(p.y)||!Number.isFinite(p.top))return;
   prior=history.scrollRestoration;
   history.scrollRestoration="manual";
   root.dataset.hcCatalogueRestoring="true";
   timeout=window.setTimeout(cancel,8000);
   let stableFrame=false;
   function attempt(){
    if(catalogueRoute()!==p!.route){cancel();return;}
    const grid=document.querySelector(".sc-results-grid[data-catalogue-key],.hc-personal-grid[data-catalogue-key]");
    if(grid?.getAttribute("data-catalogue-key")!==p!.key){stableFrame=false;frame=requestAnimationFrame(attempt);return;}
    // Let the restored grid and the route's sticky-header styling settle first.
    if(!stableFrame){stableFrame=true;frame=requestAnimationFrame(attempt);return;}
    const card=Array.from(grid.querySelectorAll<HTMLAnchorElement>("a.hc-card-photo-link"))
     .find(a=>a.pathname+a.search===p!.product)?.closest(".hc-product-card");
    const y=card?Math.max(0,window.scrollY+card.getBoundingClientRect().top-p!.top):p!.y;
    // One instant restoration; never chase a moving card with repeated scrolls.
    if(Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,behavior:"instant"});
    delete root.dataset.hcCatalogueRestoring;
    frame=requestAnimationFrame(cancel);
   }
   frame=requestAnimationFrame(attempt);
  }
  window.addEventListener("popstate",restore,true);
  window.addEventListener("pointerdown",cancel,{passive:true});
  window.addEventListener("touchmove",cancel,{passive:true});
  window.addEventListener("wheel",cancel,{passive:true});
  window.addEventListener("keydown",cancel);
  return()=>{cancel();window.removeEventListener("popstate",restore,true);window.removeEventListener("pointerdown",cancel);window.removeEventListener("touchmove",cancel);window.removeEventListener("wheel",cancel);window.removeEventListener("keydown",cancel);};
 },[]);
 return null;
}
