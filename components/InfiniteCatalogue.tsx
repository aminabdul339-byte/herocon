"use client";
import {useCallback,useEffect,useRef,useState,type MouseEvent} from "react";
import ProductCard from "@/components/ProductCard";
import ShopPersonalCard from "@/components/ShopPersonalCard";
import type {Product} from "@/lib/types";
import type {EnrichedPersonalProduct} from "@/lib/personal-shop-enrichment";
import type {ShopFxRates} from "@/lib/shop-price";
import {productId} from "@/lib/catalogue";
import "./infinite-catalogue.css";
import {CATALOGUE_RETURN,catalogueRoute,getCatalogueReturn,type ReturnPoint} from "@/components/CatalogueReturnRestoration";

type Item=Product|EnrichedPersonalProduct;
type Base={initialPage:number;total:number;filters:Record<string,string>};
type Props=Base&({kind:"business";initial:Product[]}|{kind:"personal";initial:EnrichedPersonalProduct[];audience:"women"|"men";rates:ShopFxRates});
const PAGE_SIZE=24;
const keyFor=(kind:Props["kind"],item:Item)=>kind==="personal"?(item as EnrichedPersonalProduct).id:productId(item as Product);
type Batch={items:Item[];total:number;nextPage:number|null};
type Buffered={page:number;data:Batch};
type Pending={page:number;controller:AbortController;promise:Promise<Batch|null>;data?:Batch};
type Snapshot={items:Item[];total:number;next:number|null;buffered?:Buffered};
function conserveData(){
 const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
 return Boolean(connection?.saveData||connection?.effectiveType==="2g"||connection?.effectiveType==="slow-2g");
}
const snapshots=new Map<string,Snapshot>();
function readSnapshot(key:string):Snapshot|undefined{
 const point=getCatalogueReturn();
 return point?.key===key?snapshots.get(point.id):undefined;
}
export default function InfiniteCatalogue(props:Props){
 const {kind,initial,initialPage,filters}=props;
 const cacheKey=JSON.stringify([kind,initialPage,Object.entries(filters).sort(([a],[b])=>a.localeCompare(b))]);
 const [restored]=useState(()=>readSnapshot(cacheKey));
 const [items,setItems]=useState<Item[]>(()=>restored?.items??initial);
 const [total,setTotal]=useState(()=>restored?.total??props.total);
 const [next,setNext]=useState<number|null>(()=>restored?restored.next:initialPage*PAGE_SIZE<props.total?initialPage+1:null);
 const [holdAutoLoad,setHoldAutoLoad]=useState(Boolean(restored));
 const [loading,setLoading]=useState(false);
 const [failed,setFailed]=useState(false);
 const sentinel=useRef<HTMLDivElement>(null);
 const request=useRef<Pending|null>(null);
 const buffer=useRef<Buffered|undefined>(restored?.buffered);
 const committing=useRef(false);
 const paramsKey=JSON.stringify(filters);
 function remember(e:MouseEvent<HTMLDivElement>){
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  const a=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[href]"):null;
  const card=a?.closest(".hc-product-card");
  if(!a||!card||a.origin!==location.origin||a.download||(a.target&&a.target!=="_self")||!/^\/(product|shop-for-yourself)\/[^/]+\/?$/.test(a.pathname))return;
  const id=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  const point:ReturnPoint={route:catalogueRoute(),key:cacheKey,id,product:a.pathname+a.search,top:card.getBoundingClientRect().top,y:window.scrollY};
  const buffered=buffer.current?.page===next?buffer.current:request.current?.page===next&&request.current?.data?{page:request.current.page,data:request.current.data}:undefined;
  snapshots.set(id,{items,total,next,buffered});
  while(snapshots.size>12){const oldest=snapshots.keys().next().value;if(oldest===undefined)break;snapshots.delete(oldest);}
  try{history.replaceState({...history.state,[CATALOGUE_RETURN]:point},"");}catch{}
 }
 useEffect(()=>{
  if(!holdAutoLoad)return;
  // Restore the previous batches before permitting the sentinel to fetch more.
  // Intentional scroll gestures or the explicit load button resume infinite loading.
  const resume=()=>setHoldAutoLoad(false);
  const key=(e:KeyboardEvent)=>{if(["ArrowDown","ArrowUp","PageDown","PageUp","End","Home"," "].includes(e.key))resume();};
  window.addEventListener("wheel",resume,{passive:true});
  window.addEventListener("touchmove",resume,{passive:true});
  window.addEventListener("keydown",key);
  return()=>{window.removeEventListener("wheel",resume);window.removeEventListener("touchmove",resume);window.removeEventListener("keydown",key);};
 },[holdAutoLoad]);
 useEffect(()=>()=>{request.current?.controller.abort();request.current=null;committing.current=false},[]);
 // Keep at most one future batch in flight or buffered. Prefetch never appends cards.
 const fetchBatch=useCallback((page:number):Promise<Batch|null>=>{
  if(buffer.current?.page===page)return Promise.resolve(buffer.current.data);
  if(request.current?.page===page)return request.current.promise;
  request.current?.controller.abort();
  const controller=new AbortController();
  const params=new URLSearchParams(JSON.parse(paramsKey) as Record<string,string>);
  params.set("kind",kind);params.set("page",String(page));
  const pending:Pending={page,controller,promise:Promise.resolve(null)};
  request.current=pending;
  pending.promise=(async()=>{
   try{
    const response=await fetch("/api/catalogue/browse?"+params.toString(),{signal:controller.signal,cache:"no-store"});
    if(!response.ok)throw Error("Catalogue request failed");
    const data=await response.json() as Batch;
    if(controller.signal.aborted)return null;
    if(!Array.isArray(data.items)||!Number.isFinite(data.total)||!(data.nextPage===null||data.nextPage===page+1))throw Error("Invalid catalogue response");
    pending.data=data;
    if(request.current===pending)buffer.current={page,data};
    return data;
   }catch{return null}
   finally{if(request.current===pending)request.current=null;}
  })();
  return pending.promise;
 },[kind,paramsKey]);
 useEffect(()=>{
  if(holdAutoLoad||next===null||failed||conserveData())return;
  // Fetch immediately in the background, while the customer browses the current batch.
  void fetchBatch(next);
 },[next,holdAutoLoad,failed,fetchBatch]);
 const load=useCallback(async()=>{
  if(next===null||committing.current)return;
  committing.current=true;setLoading(true);setFailed(false);
  try{
   const data=await fetchBatch(next);
   if(!committing.current)return;
   if(!data){setFailed(true);return;}
   setItems(current=>{const seen=new Set(current.map(item=>keyFor(kind,item)));return [...current,...data.items.filter(item=>{const id=keyFor(kind,item);if(!id||seen.has(id))return false;seen.add(id);return true})]});
   setTotal(data.total);setNext(data.nextPage);
   if(buffer.current?.page===next)buffer.current=undefined;
  }finally{committing.current=false;setLoading(false);}
 },[kind,next,fetchBatch]);
 useEffect(()=>{
  if(holdAutoLoad||next===null||loading||failed||!("IntersectionObserver" in window)||!sentinel.current)return;
  // Append well before the visible end, but only when the customer approaches it.
  const margin=conserveData()?500:Math.min(2600,Math.max(1600,window.innerHeight*2));
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))void load()},{rootMargin:"0px 0px "+margin+"px 0px"});
  observer.observe(sentinel.current);return()=>observer.disconnect();
 },[next,loading,failed,load,holdAutoLoad]);
 const first=(initialPage-1)*PAGE_SIZE+1;
 const shown=Math.min(total,first+items.length-1);
 return <>
  <div className={kind==="personal"?"hc-self-grid hc-personal-grid":"sc-results-grid"} aria-busy={loading} data-catalogue-key={cacheKey} data-catalogue-restored={restored?"true":undefined} onClickCapture={remember}>
   {items.map((item,i)=>props.kind==="personal"?<ShopPersonalCard key={keyFor(kind,item)} product={item as EnrichedPersonalProduct} rates={props.rates} audience={props.audience} eager={i<2}/>:<ProductCard key={keyFor(kind,item)} product={item as Product} eager={i<2}/>)}
  </div>
  <div className="hc-infinite-footer" ref={sentinel}>
   <div role="status" aria-live="polite">{loading?<><span className="hc-infinite-spinner" aria-hidden="true"/> Loading more products…</>:failed?"Could not load more products.":next===null?"You've reached the end of this collection.":"Scroll to discover more"}</div>
   <span className="hc-infinite-count">{first===1?"Showing "+shown.toLocaleString("en-GB"): "Showing "+first.toLocaleString("en-GB")+"–"+shown.toLocaleString("en-GB")} of {total.toLocaleString("en-GB")} products</span>
   {next!==null&&<button type="button" onClick={()=>{setHoldAutoLoad(false);void load();}} disabled={loading} className="hc-infinite-fallback">{failed?"Retry loading products":"Load more products"}</button>}
  </div>
 </>;
}
