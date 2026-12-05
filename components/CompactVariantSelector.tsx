"use client";
import {useEffect,useRef,useState} from "react";
import {variantGroups,isSizeGroup,type VariantChoice} from "@/lib/variant-choice";
export default function CompactVariantSelector({rows,activeKey,onSelect}:{rows:VariantChoice[];activeKey?:string;onSelect:(key:string)=>void}){
 const active=rows.find(r=>r.key===activeKey);
 const groups=variantGroups(rows,active);
 return <div className="hc-compact-options">
  {groups.map(group=><OptionGroup key={group.name} group={group} onSelect={onSelect}/>)}
 </div>;
}
function OptionGroup({group,onSelect}:{group:ReturnType<typeof variantGroups>[number];onSelect:(key:string)=>void}){
 const rail=useRef<HTMLDivElement>(null);
 const wrap=useRef<HTMLDivElement>(null);
 const [overflow,setOverflow]=useState(false);
 const [atEnd,setAtEnd]=useState(false);
 const [broken,setBroken]=useState<string[]>([]);
 const imageCount=new Set(group.options.map(o=>o.image).filter(Boolean)).size;
 const sizeGroup=isSizeGroup(group.name);
 const pictorial=!sizeGroup&&(imageCount>1||(group.options.length===1&&imageCount===1));
 const horizontal=pictorial&&!sizeGroup;
 const selected=group.options.find(o=>o.value===group.selected);
 useEffect(()=>{
  const el=rail.current,outer=wrap.current;
  if(!el||!outer||!horizontal){setOverflow(false);return;}
  function measure(){
   if(!el||!outer)return;
   const first=el.firstElementChild,last=el.lastElementChild;
   const span=first&&last?last.getBoundingClientRect().right-first.getBoundingClientRect().left+8:0;
   setOverflow(span>outer.clientWidth+2);
   setAtEnd(el.scrollLeft+el.clientWidth>=el.scrollWidth-3);
  }
  measure();
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):null;
  observer?.observe(outer);observer?.observe(el);
  Array.from(el.children).forEach(child=>observer?.observe(child));
  el.addEventListener("scroll",measure,{passive:true});
  window.addEventListener("resize",measure);
  return()=>{observer?.disconnect();el.removeEventListener("scroll",measure);window.removeEventListener("resize",measure);};
 },[horizontal,group.options.length,broken,group.name]);
 return <fieldset className={"hc-compact-option-group"+(sizeGroup?" is-size-group":"")}>
  <legend><span>{group.name}</span>{selected&&<b title={selected.value}>{selected.label}</b>}</legend>
  <div ref={wrap} className={"hc-option-rail-wrap"+(horizontal&&overflow?" has-overflow":"")}>
   <div ref={rail} className={"hc-option-rail"+(horizontal?" is-horizontal":"")}>
    {group.options.map(o=>{
     const photo=pictorial&&o.image&&!broken.includes(o.image);
     const selected=o.value===group.selected;
     return <button key={o.value} type="button" title={o.value} aria-label={group.name+": "+o.value} aria-pressed={selected} disabled={!o.target}
      className={"hc-option-pill"+(photo?" is-photo":"")+(sizeGroup?" is-size":"")+(selected?" is-selected":"")} onClick={()=>{if(o.target)onSelect(o.target);}}>
       {photo?<img src={o.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setBroken(old=>[...old,o.image!])}/>:<span>{o.label}</span>}
       {selected&&photo&&<svg className="hc-option-tick" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="m6 10 2.5 2.5L14 7" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
     </button>;
    })}
   </div>
   {horizontal&&overflow&&<button className="hc-option-next" type="button" aria-label={(atEnd?"Previous ":"More ")+group.name.toLowerCase()+" options"} onClick={()=>rail.current?.scrollBy({left:(atEnd?-1:1)*Math.max(100,(rail.current?.clientWidth||240)*.75),behavior:"smooth"})}><svg viewBox="0 0 20 20" aria-hidden="true" style={{transform:atEnd?"rotate(180deg)":undefined}}><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
  </div>
  {selected&&selected.label!==selected.value&&<details className="hc-option-full-label"><summary>Option details</summary><p>{selected.value}</p></details>}
 </fieldset>;
}
