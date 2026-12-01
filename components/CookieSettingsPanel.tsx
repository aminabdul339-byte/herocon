"use client";
import {useEffect,useState} from "react";
import {PRIVACY_KEY as KEY,PRIVACY_EVENT,SESSION_KEY} from "@/lib/analytics-model";
import {setAnalyticsChoice} from "./VisitorAnalytics";
export default function CookieSettingsPanel(){
 const [loaded,setLoaded]=useState(false);
 const [saved,setSaved]=useState(false);
 const [allowed,setAllowed]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{
  try{const value=localStorage.getItem(KEY);setSaved(Boolean(value));setAllowed(JSON.parse(value||"null")?.analytics===true);}catch{}
  setLoaded(true);
 },[]);
 function choose(allow:boolean){
  if(setAnalyticsChoice(allow)){setSaved(true);setAllowed(allow);setMessage(allow?"Optional browsing analytics are enabled. You can change your choice at any time.":"Your preference has been saved. Optional analytics and advertising tracking are off.");}
  else setMessage("Your browser did not allow this preference to be saved.");
 }
 function clear(){
  try{
   localStorage.removeItem("herocon-cart-v1");
   localStorage.removeItem("herocon-saved");
   localStorage.removeItem(KEY);
   sessionStorage.removeItem(SESSION_KEY);
   window.dispatchEvent(new Event(PRIVACY_EVENT));
   window.location.reload();
  }catch{setMessage("Unable to clear local site data. You can also clear storage through your browser settings.");}
 }
 return <div className="hc-cookie-panel">
  <div className="hc-cookie-setting"><div><h3>Essential site storage</h3><p>Used to remember your saved products, cart selections and privacy choice in this browser. It supports features you request.</p></div><span className="hc-cookie-status">When needed</span></div>
  <div className="hc-cookie-setting"><div><h3>Optional analytics and advertising tracking</h3><p>Optional first-party analytics measure browsing sessions and page activity only after you allow them. No advertising trackers are used.</p></div><span className="hc-cookie-status">{allowed?"Allowed":"Off"}</span></div>
  <div className="hc-cookie-actions">
   <button onClick={()=>choose(false)} type="button" className="hc-legal-primary">Keep optional tracking off</button>
   <button onClick={()=>choose(true)} type="button" className="hc-legal-secondary">Allow optional analytics</button>
   <button onClick={clear} type="button" className="hc-legal-secondary">Clear cart, saved items & preferences</button>
  </div>
  {loaded&&saved&&!message&&<p className="hc-legal-small">A privacy preference is saved on this device.</p>}
  {message&&<p className="hc-legal-confirmation" role="status">{message}</p>}
  <p className="hc-legal-small">Third-party sites you choose to visit have their own tracking and privacy practices. This page cannot control cookies on those websites.</p>
 </div>;
}
