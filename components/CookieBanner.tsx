"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
export const PRIVACY_KEY="herocon-privacy-preferences-v1";
export default function CookieBanner(){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  try{setVisible(!localStorage.getItem(PRIVACY_KEY));}catch{setVisible(true);}
 },[]);
 function choose(choice:"accept"|"necessary"){
  // Neither choice enables trackers: optional tracking is not in use.
  try{localStorage.setItem(PRIVACY_KEY,JSON.stringify({version:1,essential:true,analytics:false,advertising:false,choice,updatedAt:new Date().toISOString()}));}catch{}
  setVisible(false);
 }
 if(!visible)return null;
 return <aside className="hc-cookie-banner" aria-label="Cookie preferences">
  <h2>Cookies</h2>
  <p>We use cookies and browser storage to keep you signed in and remember your cart and preferences. Optional analytics and advertising tracking are off. <Link href="/privacy-policy">Privacy</Link></p>
  <div className="hc-cookie-banner-actions">
   <button type="button" onClick={()=>choose("accept")}>Accept</button>
   <button type="button" onClick={()=>choose("necessary")}>Only necessary</button>
  </div>
 </aside>;
}
