"use client";
import {FREE_PLATFORM_ACCESS} from "@/lib/membership-policy";
import {ArrowIcon} from "@/components/ArrowIcon";
import {Suspense,useEffect,useState} from "react";
import {useSearchParams} from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import {useCart} from "@/components/CartProvider";

type State={
 freePremiumAccess?:boolean;complimentaryOwnerPremium?:boolean;ownerBuyAccess?:boolean;paidMembershipActive?:boolean;billingLookupUnavailable?:boolean;
 membershipActive?:boolean;testMembershipActive?:boolean;billingReady?:boolean;
 canSubscribe?:boolean;ownerLiveTest?:boolean;mode?:"test"|"live";status?:string;renewalAt?:string|null;
 cancelAtPeriodEnd?:boolean;hasBillingAccount?:boolean;
};
function safeNext(value:string|null){
 return value&&value.startsWith("/")&&!value.startsWith("//")&&!/[\\\r\n]/.test(value)&&value.length<280?value:"/cart?checkout=1";
}
function MembershipGate(){
 const params=useSearchParams();
 const next=safeNext(params.get("next"));
 const {account}=useCart();
 const [loading,setLoading]=useState(true),[working,setWorking]=useState(false);
 const [membership,setMembership]=useState<State>({});
 const [error,setError]=useState("");
 const [consents,setConsents]=useState(false);
 useEffect(()=>{
  if(account.status!=="authenticated"){setLoading(false);return;}
  let alive=true;
  setLoading(true);
  fetch("/api/account/membership",{cache:"no-store",credentials:"same-origin"})
   .then(async response=>response.ok?response.json():null)
   .then(data=>{if(alive){setMembership(data||{});setLoading(false);}})
   .catch(()=>{if(alive){setLoading(false);setError("Unable to check membership.");}});
  return ()=>{alive=false;};
 },[account.status,account.id]);
 async function launch(kind:"checkout"|"portal"){
  if(working)return;
  if(FREE_PLATFORM_ACCESS&&kind==="checkout")return;
  if(kind==="checkout"&&!consents){setError("Please confirm the monthly billing terms before continuing.");return;}
  setWorking(true);setError("");
  try{
   const response=await fetch("/api/membership/"+kind,{
    method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(kind==="checkout"?{recurringBillingAcknowledged:consents}:{}),cache:"no-store"
   });
   const result=await response.json() as {url?:string;error?:string};
   if(!response.ok)throw Error(result.error||"Stripe Billing is unavailable.");
   if(!result.url||!(kind==="checkout"?result.url.startsWith("https://checkout.stripe.com/"):result.url.startsWith("https://billing.stripe.com/")))
    throw Error("Invalid Stripe billing link.");
   window.location.assign(result.url);
  }catch(e){setError(e instanceof Error?e.message:"Unable to open Stripe Billing.");setWorking(false);}
 }
 const active=Boolean(membership.membershipActive||membership.testMembershipActive);
 const isTest=membership.mode==="test";
 const through=membership.renewalAt?new Date(membership.renewalAt).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):null;
 if(FREE_PLATFORM_ACCESS)return <main className="hc-account-page">
  <Header/><section className="hc-member-purchase-shell">
   <p className="hc-premium-kicker">YOUR HEROCON ACCOUNT</p>
   <h1>Full access.<br/><em>Free for now.</em></h1>
   <p>All currently available platform features are included with a free verified account. New subscriptions are paused. Public product checkout and international shipping payments are not yet available.</p>
   <div className="hc-member-purchase-card">
    {account.status==="checking"||loading?<p>Checking your account…</p>:account.status!=="authenticated"?
     <Link className="hc-account-primary-link" href="/account">Create an account or sign in <ArrowIcon direction="right"/></Link>:<>
      <p>Free platform access is active.</p>
      {membership.paidMembershipActive&&<p>Previous paid subscriptions may still renew until cancelled. Please manage your existing billing below or contact support.</p>}
      {membership.billingLookupUnavailable&&<p>We could not verify previous billing. Contact support if you have ever subscribed.</p>}
      {membership.hasBillingAccount&&<button type="button" className="hc-member-billing-button" disabled={working} onClick={()=>launch("portal")}>Manage previous billing and cancellation <ArrowIcon/></button>}
      {membership.ownerBuyAccess&&<Link className="hc-account-primary-link" href="/pilot/buckydrop">Open private owner pilot <ArrowIcon direction="right"/></Link>}
      <Link className="hc-account-primary-link" href="/search">Explore products <ArrowIcon direction="right"/></Link>
     </>}
    {error&&<p role="alert">{error}</p>}
   </div>
  </section></main>;
 return <main className="hc-account-page">
  <Header/>
  <section className="hc-member-purchase-shell">
   <p className="hc-premium-kicker">HEROCON MEMBERSHIP</p>
   <h1>Herocon membership.<br/><em>£9.99/month.</em></h1>
   <p>Optional early-access membership. Your account, catalogue and cart are free. Product ordering, warehouse fulfilment and shipping payments are not currently available.</p>
   <div className="hc-member-purchase-card">
    <span>MONTHLY MEMBERSHIP</span>
    <strong>£9.99 <small>/ month</small></strong>
    {account.status==="checking"||loading?<p>Checking membership…</p>:
     account.status!=="authenticated"?<>
      <p>Create a free account or sign in to continue.</p>
      <Link className="hc-account-primary-link" href={"/account?next="+encodeURIComponent("/membership/activate?next="+encodeURIComponent(next))}>Sign in / Create an account <ArrowIcon direction="right"/></Link>
     </>:membership.complimentaryOwnerPremium?<>
      <p><strong>Owner Premium — complimentary lifetime access while your owner account is authorised.</strong> No £9.99 monthly subscription or recurring billing is required.</p>
      <p>Only your verified owner account can use the private BuckyDrop product-purchasing pilot. Real payment remains locked until fulfilment and shipping are validated.</p>
      {membership.paidMembershipActive&&<p style={{color:"#8b4c2d"}}>An existing paid subscription may still renew until cancelled separately.</p>}
      {membership.billingLookupUnavailable&&<p style={{color:"#8b4c2d"}}>Previous subscription status could not be verified. Check Stripe if you have ever paid for membership.</p>}
      {membership.hasBillingAccount&&<button className="hc-member-billing-button" type="button" disabled={working} onClick={()=>launch("portal")}>Manage existing Stripe billing and cancellation</button>}
      <Link className="hc-account-primary-link" href="/pilot/buckydrop">Open owner-only purchasing <ArrowIcon direction="right"/></Link>
     </>:active?<>
      <p><strong>{isTest?"Test membership active":"Membership active"}</strong>{through?" · Paid through "+through:""}{membership.cancelAtPeriodEnd?" · Cancels at period end.":""}</p>
      {isTest?<p>Stripe test mode. No real payment has been made, and product purchases remain locked.</p>:
       <><p>Product ordering and international shipping payments are not currently available through Herocon.</p><Link className="hc-account-primary-link" href="/search">Browse the catalogue <ArrowIcon direction="right"/></Link></>}
      <button className="hc-member-billing-button" type="button" disabled={working} onClick={()=>launch("portal")}>Manage billing and cancellation <ArrowIcon/></button>
     </>:<>
      <p className="hc-member-purchase-fine-print">£9.99 charged today and every month until cancelled. This supports Herocon while the sourcing checkout is being developed. <strong>Membership does not currently allow you to place product orders or pay for international shipping through Herocon.</strong> Products and international shipping are separate charges once available.</p>
      {membership.ownerLiveTest&&<p role="note" style={{color:"#874d25",fontWeight:600}}>
       Owner-only LIVE billing test: your card will be charged £9.99 now and renew monthly until you cancel.
       Herocon's product ordering and international shipping checkout are not yet available.
       Use Manage billing to cancel your test subscription.
      </p>}
      {membership.billingReady&&membership.canSubscribe?
       <>
        {isTest&&<p style={{color:"#a36632"}}>Stripe test mode — no real money will be charged.</p>}
        <label className="hc-member-consent">
         <input type="checkbox" checked={consents} onChange={e=>setConsents(e.target.checked)}/>
         <span>I understand that £9.99 will be charged now and every month until I cancel. Product ordering and shipping through Herocon are not yet available; this is an optional early-access membership while those features are being developed. Product and shipping costs are separate once available. I can cancel through Stripe and have reviewed the <Link href="/terms-and-conditions">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</span>
        </label>
        <p className="hc-member-cancellation-note">Cancel anytime. Regular cancellation takes effect at the end of your paid billing period: access continues until then, with no further monthly payment. Cancellation does not automatically refund unused time; your statutory cancellation and refund rights remain unaffected.</p>
        <button type="button" className="hc-account-primary-link hc-member-billing-button" disabled={working||!consents}
         onClick={()=>launch("checkout")}>{working?"Opening Stripe…":isTest?"Try membership in Stripe Test Mode":<>Subscribe for £9.99/month <ArrowIcon direction="right"/></>}</button>
       </>:
       <p>Membership payments are currently unavailable.</p>}
      {membership.hasBillingAccount&&<button className="hc-member-billing-button" type="button" disabled={working} onClick={()=>launch("portal")}>Manage existing billing <ArrowIcon direction="right"/></button>}
      <Link className="hc-membership-secondary" href="/cart">Return to cart <ArrowIcon direction="right"/></Link>
     </>}
    {error&&<p role="alert" style={{color:"#a14235"}}>{error}</p>}
   </div>
   <p>You can manage or cancel your membership through Stripe. Orders and delivery payments are not yet available.</p>
  </section>
 </main>;
}
export default function MembershipActivationPage(){
 return <Suspense fallback={<main className="hc-account-page"><Header/><p>Loading membership…</p></main>}><MembershipGate/></Suspense>;
}
