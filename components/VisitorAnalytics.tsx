"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {PRIVACY_KEY,PRIVACY_EVENT,SESSION_KEY,CRO_RETURN_KEY,isCroKind,validEventKind,type CroKind,analyticsPath,trafficSource,uuid} from "@/lib/analytics-model";
import styles from "./visitor-analytics.module.css";
type Preference="loading"|"unset"|"yes"|"no";
export function readAnalyticsChoice():Preference{
 try{const p=JSON.parse(localStorage.getItem(PRIVACY_KEY)||"null");return p===null?"unset":p.analytics===true?"yes":"no";}catch{return "no";}
}
export function setAnalyticsChoice(allowed:boolean){
 try{
  localStorage.setItem(PRIVACY_KEY,JSON.stringify({version:1,essential:true,analytics:allowed,advertising:false,updatedAt:new Date().toISOString()}));
  if(!allowed){sessionStorage.removeItem(SESSION_KEY);localStorage.removeItem(CRO_RETURN_KEY);}
  window.dispatchEvent(new Event(PRIVACY_EVENT));return true;
 }catch{return false;}
}
type Session={id:string;last:number;source:string};
function getSession():Session|null{
 try{
  const now=Date.now(),old=JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null") as Session|null;
  const session=old&&uuid.test(old.id)&&now-old.last<30*60000&&["Direct","Search","Social","Referral"].includes(old.source)?{...old,last:now}:{id:crypto.randomUUID(),last:now,source:trafficSource(document.referrer,location.hostname)};
  sessionStorage.setItem(SESSION_KEY,JSON.stringify(session));return session;
 }catch{return null;}
}
export default function VisitorAnalytics(){
 const path=usePathname(),[choice,setChoice]=useState<Preference>("loading");
 const last=useRef("");
 useEffect(()=>{const sync=()=>setChoice(readAnalyticsChoice());sync();window.addEventListener(PRIVACY_EVENT,sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener(PRIVACY_EVENT,sync);window.removeEventListener("storage",sync);};},[]);
 useEffect(()=>{
  const safe=analyticsPath(path||"");
  if(choice!=="yes"||!safe){last.current="";return;}
  function send(kind:"view"|"heartbeat"|CroKind){
   if(document.visibilityState!=="visible"||readAnalyticsChoice()!=="yes"||!safe||!validEventKind(kind,safe))return;
   const session=getSession();if(!session)return;
   if(kind==="view"&&last.current===session.id+safe)return;
   if(kind==="view")last.current=session.id+safe;
   void fetch("/api/analytics/collect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:crypto.randomUUID(),session:session.id,path:safe,source:session.source,kind}),keepalive:true}).catch(()=>{});
  }
  function returnVisit(){
   try{const session=getSession();if(!session)return;
    const today=new Date().toISOString().slice(0,10),prior=localStorage.getItem(CRO_RETURN_KEY);
    if(prior&&/^\d{4}-\d{2}-\d{2}$/.test(prior)&&prior<today){localStorage.setItem(CRO_RETURN_KEY,today);send("returning_visit");}
    else if(!prior)localStorage.setItem(CRO_RETURN_KEY,today);
   }catch{}
  }
  returnVisit();
  const click=(e:MouseEvent)=>{if(e.type==="auxclick"&&e.button!==1)return;const target=e.target instanceof Element?e.target.closest<HTMLElement>("a[data-cro-event],button[data-cro-event]"):null;if(target&&!target.hasAttribute("disabled")){const kind=target.dataset.croEvent;if(isCroKind(kind))send(kind);}};
  const submit=(e:Event)=>{const form=e.target;if(form instanceof HTMLFormElement){const kind=form.dataset.croEvent;if(isCroKind(kind))send(kind);}};
  document.addEventListener("click",click,true);document.addEventListener("auxclick",click,true);document.addEventListener("submit",submit,true);
  send("view");const visible=()=>{if(document.visibilityState==="visible")send("view");};
  document.addEventListener("visibilitychange",visible);
  const timer=setInterval(()=>{if(document.visibilityState==="visible"){send("view");send("heartbeat");}},60000);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",visible);document.removeEventListener("click",click,true);document.removeEventListener("auxclick",click,true);document.removeEventListener("submit",submit,true);};
 },[path,choice]);
 if(choice!=="unset"||!analyticsPath(path||""))return null;
 return <aside className={styles.banner} aria-label="Optional analytics preferences"><div><strong>Help improve Herocon</strong><p>Allow optional analytics to understand browsing, searches and supplier-link clicks. No search terms or advertising tracking. <a href="/cookie-settings">Privacy choices</a></p></div><div className={styles.actions}><button type="button" onClick={()=>{if(setAnalyticsChoice(false))setChoice("no");}}>No thanks</button><button type="button" className={styles.allow} onClick={()=>{if(setAnalyticsChoice(true))setChoice("yes");}}>Allow analytics</button></div></aside>;
}
