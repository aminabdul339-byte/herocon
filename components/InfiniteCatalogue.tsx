"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import ProductCard from "@/components/ProductCard";
import ShopPersonalCard from "@/components/ShopPersonalCard";
import type {Product} from "@/lib/types";
import type {EnrichedPersonalProduct} from "@/lib/personal-shop-enrichment";
import type {ShopFxRates} from "@/lib/shop-price";
import {productId} from "@/lib/catalogue";
import "./infinite-catalogue.css";

type Item=Product|EnrichedPersonalProduct;
type Base={initialPage:number;total:number;filters:Record<string,string>};
type Props=Base&({kind:"business";initial:Product[]}|{kind:"personal";initial:EnrichedPersonalProduct[];audience:"women"|"men";rates:ShopFxRates});
const PAGE_SIZE=24;
const keyFor=(kind:Props["kind"],item:Item)=>kind==="personal"?(item as EnrichedPersonalProduct).id:productId(item as Product);
export default function InfiniteCatalogue(props:Props){
 const {kind,initial,initialPage,filters}=props;
 const [items,setItems]=useState<Item[]>(initial);
 const [total,setTotal]=useState(props.total);
 const [next,setNext]=useState<number|null>(initialPage*PAGE_SIZE<props.total?initialPage+1:null);
 const [loading,setLoading]=useState(false);
 const [failed,setFailed]=useState(false);
 const sentinel=useRef<HTMLDivElement>(null);
 const request=useRef<AbortController|null>(null);
 const paramsKey=JSON.stringify(filters);
 useEffect(()=>()=>{request.current?.abort();request.current=null},[]);
 const load=useCallback(async()=>{
  if(next===null||request.current)return;
  const controller=new AbortController();request.current=controller;setLoading(true);setFailed(false);
  try{
   const params=new URLSearchParams(JSON.parse(paramsKey) as Record<string,string>);params.set("kind",kind);params.set("page",String(next));
   const response=await fetch("/api/catalogue/browse?"+params.toString(),{signal:controller.signal,cache:"no-store"});
   if(!response.ok)throw Error("Catalogue request failed");
   const data=await response.json() as {items:Item[];total:number;nextPage:number|null};
   if(controller.signal.aborted)return;
   if(!Array.isArray(data.items)||!Number.isFinite(data.total)||!(data.nextPage===null||data.nextPage===next+1))throw Error("Invalid catalogue response");
   setItems(current=>{const seen=new Set(current.map(item=>keyFor(kind,item)));return [...current,...data.items.filter(item=>{const id=keyFor(kind,item);if(!id||seen.has(id))return false;seen.add(id);return true})]});
   setTotal(data.total);setNext(data.nextPage);
  }catch{if(!controller.signal.aborted)setFailed(true)}
  finally{if(request.current===controller){request.current=null;setLoading(false)}}
 },[kind,next,paramsKey]);
 useEffect(()=>{
  if(next===null||loading||failed||!("IntersectionObserver" in window)||!sentinel.current)return;
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))void load()},{rootMargin:"0px 0px 500px 0px"});
  observer.observe(sentinel.current);return()=>observer.disconnect();
 },[next,loading,failed,load]);
 const first=(initialPage-1)*PAGE_SIZE+1;
 const shown=Math.min(total,first+items.length-1);
 return <>
  <div className={kind==="personal"?"hc-self-grid hc-personal-grid":"sc-results-grid"} aria-busy={loading}>
   {items.map((item,i)=>props.kind==="personal"?<ShopPersonalCard key={keyFor(kind,item)} product={item as EnrichedPersonalProduct} rates={props.rates} audience={props.audience}/>:<ProductCard key={keyFor(kind,item)} product={item as Product} eager={i<2}/>)}
  </div>
  <div className="hc-infinite-footer" ref={sentinel}>
   <div role="status" aria-live="polite">{loading?<><span className="hc-infinite-spinner" aria-hidden="true"/> Loading more products…</>:failed?"Could not load more products.":next===null?"You've reached the end of this collection.":"Scroll to discover more"}</div>
   <span className="hc-infinite-count">{first===1?"Showing "+shown.toLocaleString("en-GB"): "Showing "+first.toLocaleString("en-GB")+"–"+shown.toLocaleString("en-GB")} of {total.toLocaleString("en-GB")} products</span>
   {next!==null&&<button type="button" onClick={()=>void load()} disabled={loading} className="hc-infinite-fallback">{failed?"Retry loading products":"Load more products"}</button>}
  </div>
 </>;
}
