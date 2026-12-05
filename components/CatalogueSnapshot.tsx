"use client";
import {useSyncExternalStore,type ReactNode,type MouseEvent} from "react";

export const RETURN_KEY="heroconCatalogueReturn";
export const catalogueRoute=()=>location.pathname+location.search+location.hash;
type Point={route:string;product:string;snapshotId?:string};
const snapshots=new Map<string,ReactNode>();
function point():Point|undefined{
 if(typeof window==="undefined")return;
 const p=history.state?.[RETURN_KEY] as Point|undefined;
 return p?.route===catalogueRoute()?p:undefined;
}
function readSnapshot():ReactNode|null{
 const id=point()?.snapshotId;
 return id&&snapshots.has(id)?snapshots.get(id)!:null;
}
function subscribe(notify:()=>void){
 window.addEventListener("popstate",notify);
 return ()=>window.removeEventListener("popstate",notify);
}
const serverSnapshot=()=>null;
export default function CatalogueSnapshot({children}:{children:ReactNode}){
 const restored=useSyncExternalStore(subscribe,readSnapshot,serverSnapshot);
 const visible=restored??children;
 function capture(e:MouseEvent<HTMLDivElement>){
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  const a=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[href]"):null;
  const p=point();
  if(!a||!a.closest(".hc-product-card")||!p?.snapshotId||a.origin!==location.origin||a.pathname+a.search!==p.product)return;
  snapshots.delete(p.snapshotId);
  snapshots.set(p.snapshotId,visible);
  while(snapshots.size>12){const oldest=snapshots.keys().next().value;if(oldest===undefined)break;snapshots.delete(oldest);}
 }
 // display:contents keeps the existing responsive layout and pagination styling.
 return <div style={{display:"contents"}} onClickCapture={capture}>{visible}</div>;
}
