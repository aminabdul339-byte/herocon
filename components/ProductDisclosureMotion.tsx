"use client";
import {useEffect,useLayoutEffect,useRef,type RefObject} from "react";
const reduce=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function animateHeight(el:HTMLElement,from:number,to:number,done:()=>void){
 if(reduce()||typeof el.animate!=="function"||Math.abs(from-to)<1){done();return;}
 const animation=el.animate([{height:from+"px",overflow:"hidden"},{height:to+"px",overflow:"hidden"}],{duration:300,easing:"cubic-bezier(.22,1,.36,1)"});
 animation.onfinish=done;
 return animation;
}
export function useTitleMotion(ref:RefObject<HTMLHeadingElement|null>,expanded:boolean){
 const before=useRef<number|null>(null),animation=useRef<Animation|undefined>(undefined);
 useLayoutEffect(()=>{
  const el=ref.current;if(!el||before.current===null)return;
  const height=before.current;before.current=null;
  animation.current?.cancel();
  animation.current=animateHeight(el,height,el.getBoundingClientRect().height,()=>{animation.current=undefined});
  return()=>{animation.current?.cancel();animation.current=undefined};
 },[expanded,ref]);
 return()=>{before.current=ref.current?.getBoundingClientRect().height??null};
}
export function useProductDisclosureMotion(){
 useEffect(()=>{
  type Running={animation?:Animation;target:boolean};
  const running=new Map<HTMLDetailsElement,Running>();
  const click=(e:MouseEvent)=>{
   if(e.defaultPrevented||reduce()||!(e.target instanceof Element))return;
   const summary=e.target.closest("summary");
   const el=summary?.parentElement;
   if(!(el instanceof HTMLDetailsElement)||!el.matches(".hc-collapsible-product-details,.hc-editorial-accordions>details")||typeof el.animate!=="function")return;
   e.preventDefault();
   const old=running.get(el),target=!(old?.target??el.open),from=el.getBoundingClientRect().height;
   old?.animation?.cancel();
   // Native disclosure semantics remain intact; only its height is animated.
   el.open=true;
   const openHeight=el.getBoundingClientRect().height;
   el.open=false;
   const closedHeight=el.getBoundingClientRect().height;
   el.open=true;
   el.dataset.hcMotionClosing=target?"false":"true";
   const entry:Running={target};
   running.set(el,entry);
   const done=()=>{
    if(running.get(el)!==entry)return;
    el.open=target;delete el.dataset.hcMotionClosing;running.delete(el);
   };
   entry.animation=animateHeight(el,from,target?openHeight:closedHeight,done);
  };
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const finish=()=>{for(const [el,state] of running){state.animation?.cancel();el.open=state.target;delete el.dataset.hcMotionClosing;}running.clear()};
  document.addEventListener("click",click);
  preference.addEventListener?.("change",finish);
  return()=>{document.removeEventListener("click",click);preference.removeEventListener?.("change",finish);finish()};
 },[]);
}
