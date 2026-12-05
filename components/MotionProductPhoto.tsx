"use client";
import {useEffect,useRef,useState} from "react";
export default function MotionProductPhoto({src,alt,onError}:{src:string;alt:string;onError:(src:string)=>void}){
 const [shown,setShown]=useState(src),[previous,setPrevious]=useState<string|null>(null);
 const shownRef=useRef(src),failure=useRef(onError);
 failure.current=onError;
 useEffect(()=>{
  if(src===shownRef.current)return;
  let cancelled=false;
  const img=new Image();
  img.referrerPolicy="no-referrer";
  img.onload=()=>{
   if(cancelled)return;
   const old=shownRef.current;
   shownRef.current=src;
   setPrevious(window.matchMedia("(prefers-reduced-motion: reduce)").matches?null:old);
   setShown(src);
  };
  img.onerror=()=>{if(!cancelled)failure.current(src)};
  img.src=src;
  return()=>{cancelled=true;img.onload=null;img.onerror=null};
 },[src]);
 useEffect(()=>{
  if(!previous)return;
  const timer=window.setTimeout(()=>setPrevious(null),280);
  return()=>window.clearTimeout(timer);
 },[previous,shown]);
 return <>
  <img src={shown} alt={alt} fetchPriority="high" decoding="async" referrerPolicy="no-referrer" onError={()=>{if(shown===src)onError(shown)}}/>
  {previous&&<img key={shown} className="hc-motion-photo-previous" src={previous} alt="" aria-hidden="true" referrerPolicy="no-referrer"/>}
 </>;
}
