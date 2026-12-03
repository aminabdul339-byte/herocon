"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {PRIVACY_KEY,PRIVACY_EVENT,SESSION_KEY,analyticsPath,trafficSource,uuid} from "@/lib/analytics-model";
import styles from "./visitor-analytics.module.css";
type Preference="loading"|"unset"|"yes"|"no";
export function readAnalyticsChoice():Preference{
 try{const p=JSON.parse(localStorage.getItem(PRIVACY_KEY)||"null");return p===null?"unset":p.analytics===true?"yes":"no";}catch{return "no";}
}
export function setAnalyticsChoice(allowed:boolean){
 try{
  localStorage.setItem(PRIVACY_KEY,JSON.stringify({version:1,essential:true,analytics:allowed,advertising:false,updatedAt:new Date().toISOString()}));
  if(!allowed)sessionStorage.removeItem(SESSION_KEY);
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
  function send(kind:"view"|"heartbeat"){
   if(document.visibilityState!=="visible"||readAnalyticsChoice()!=="yes"||!safe)return;
   const session=getSession();if(!session)return;
   if(kind==="view"&&last.current===session.id+safe)return;
   if(kind==="view")last.current=session.id+safe;
   void fetch("/api/analytics/collect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:crypto.randomUUID(),session:session.id,path:safe,source:session.source,kind}),keepalive:true}).catch(()=>{});
  }
  send("view");const visible=()=>{if(document.visibilityState==="visible")send("view");};
  document.addEventListener("visibilitychange",visible);
  const timer=setInterval(()=>{if(document.visibilityState==="visible"){send("view");send("heartbeat");}},60000);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",visible);};
 },[path,choice]);
 if(choice!=="unset"||!analyticsPath(path||""))return null;
 return <aside className={styles.banner} aria-label="Cookie and privacy preferences"><div><strong>Your privacy choices</strong><p>We use essential storage to keep Herocon working. Help improve Herocon by allowing optional browsing analytics. No advertising tracking.</p></div><div className={styles.categories}><div><span><b>Essential cookies &amp; storage</b><small>Security, sign-in, your cart and saved privacy choices, when needed.</small></span><span className={styles.status}>Always active</span></div><div><span><b>Optional analytics</b><small>Helps us understand what is useful. Off unless you allow it.</small></span><span className={styles.status}>Optional</span></div></div><div className={styles.actions}><button type="button" onClick={()=>{if(setAnalyticsChoice(false))setChoice("no");}}>Essential only</button><button type="button" onClick={()=>{if(setAnalyticsChoice(true))setChoice("yes");}}>Allow analytics</button></div><a className={styles.settings} href="/cookie-settings">Manage privacy choices</a></aside>;
}
