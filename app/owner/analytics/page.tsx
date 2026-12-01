import type {Metadata} from "next";
import Link from "next/link";
import Header from "@/components/Header";
import {currentCustomer} from "@/lib/customer-auth";
import {isOwnerPremiumCustomer} from "@/lib/owner-premium";
import {getBrowseProducts} from "@/lib/catalogue-server";
import {personalAll} from "@/lib/catalogue-access";
import OwnerAnalyticsDashboard from "@/components/OwnerAnalyticsDashboard";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Owner analytics",robots:{index:false,follow:false}};
export default async function OwnerAnalyticsPage(){
 if(!isOwnerPremiumCustomer(await currentCustomer()))return <main><Header/><section className="sc-container" style={{padding:"55px 20px"}}><h1>Owner analytics</h1><p>Sign in to your authorised Herocon owner account to access private store analytics.</p><Link className="sc-button sc-button-dark" href="/account?next=%2Fowner%2Fanalytics">Sign in</Link></section></main>;
 const catalogue=await Promise.all([getBrowseProducts(),personalAll("women"),personalAll("men")]).then(([business,women,men])=>({business:business.length,personal:new Set([...women,...men].map(p=>p.id)).size,women:women.length,men:men.length})).catch(()=>null);
 return <OwnerAnalyticsDashboard catalogue={catalogue}/>;
}
