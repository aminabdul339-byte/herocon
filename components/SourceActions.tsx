"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowIcon} from "@/components/ArrowIcon";
export type AgentOption={id:string;label:string;href:string};
export default function SourceActions({listing,agents=[]}:{listing:string;agents?:AgentOption[]}){
 const [copied,setCopied]=useState(false),[manual,setManual]=useState(false);
 async function copy(){try{await navigator.clipboard.writeText(listing);setCopied(true);setManual(false);}catch{setManual(true);}}
 return <div className="hc-cro-source-actions">
  <a className="hc-cro-direct-cta" href={listing} target="_blank" rel="noopener noreferrer" data-cro-event="marketplace_click">Buy on original marketplace <ArrowIcon direction="right"/></a>
  <details className="hc-cro-agent"><summary>Buy with an agent <span aria-hidden="true">+</span></summary>
   <p>Use an independent agent to help purchase and ship your order. Confirm their fees and select your options again on their site.</p>
   {agents.length>0&&<div className="hc-cro-agent-links">{agents.map(a=><a key={a.id} href={a.href} target="_blank" rel="noopener noreferrer" data-cro-event="agent_click">Open {a.label} <ArrowIcon direction="right"/></a>)}</div>}
   <button type="button" data-cro-event="source_copy" onClick={()=>void copy()}>{copied?"Original link copied":"Copy original link for your agent"}</button>
   {manual&&<input aria-label="Original marketplace link" readOnly value={listing} onFocus={e=>e.currentTarget.select()}/>}
   <Link href="/how-it-works" prefetch={false}>How sourcing works <ArrowIcon direction="right"/></Link>
  </details>
  <p className="hc-cro-source-note">External purchase. Confirm stock, total cost and seller terms before ordering.</p>
 </div>;
}
