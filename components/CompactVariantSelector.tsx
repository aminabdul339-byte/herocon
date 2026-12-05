"use client";
import {useRef,useState} from "react";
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
 const [broken,setBroken]=useState<string[]>([]);
 const imageCount=new Set(group.options.map(o=>o.image).filter(Boolean)).size;
 const sizeGroup=isSizeGroup(group.name);
 const pictorial=!sizeGroup&&(imageCount>1||(group.options.length===1&&imageCount===1));
 const horizontal=pictorial&&!sizeGroup;
 const selected=group.options.find(o=>o.value===group.selected);
 return <fieldset className={"hc-compact-option-group"+(sizeGroup?" is-size-group":"")}>
  <legend><span>{group.name}</span>{selected&&<b title={selected.value}>{selected.label}</b>}</legend>
  <div className="hc-option-rail-wrap">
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
   {horizontal&&group.options.length>5&&<button className="hc-option-next" type="button" aria-label={"More "+group.name.toLowerCase()+" options"} onClick={()=>rail.current?.scrollBy({left:Math.max(140,(rail.current?.clientWidth||240)*.75),behavior:"smooth"})}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
  </div>
  {selected&&selected.label!==selected.value&&<details className="hc-option-full-label"><summary>Option details</summary><p>{selected.value}</p></details>}
 </fieldset>;
}
