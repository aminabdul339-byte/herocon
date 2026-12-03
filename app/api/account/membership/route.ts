import {NextResponse} from "next/server";
import {currentCustomer} from "@/lib/customer-auth";
import {managementMode,getMembershipStatus} from "@/lib/membership-billing";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
export async function GET(){
 const user=await currentCustomer();if(!user)return reply({authenticated:false},401);
 const base={authenticated:true,membershipActive:true,billingReady:false,canSubscribe:false,priceGBP:"0.00",interval:"none",status:"free_account"};
 try{const mode=await managementMode(user);const existing=mode?await getMembershipStatus(user,mode):null;return reply({...base,mode,hasBillingAccount:Boolean(existing?.subscriptionId),paidMembershipActive:mode==="live"&&Boolean(existing?.active),cancelAtPeriodEnd:existing?.cancelAtPeriodEnd||false,renewalAt:existing?.renewalAt||null});}catch{return reply({...base,billingLookupUnavailable:true});}
}
