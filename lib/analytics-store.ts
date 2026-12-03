import "server-only";
import {analyticsEvent,deviceClass,type AnalyticsSummary,type ConversionSummary} from "./analytics-model";
function config(){
 const url=process.env.HEROCON_SUPABASE_URL,key=process.env.HEROCON_SUPABASE_PUBLISHABLE_KEY,secret=process.env.HEROCON_ANALYTICS_KEY;
 if(!url||!key||!secret)throw Error("Analytics storage is not connected");
 return {url:new URL(url).origin+"/rest/v1/",headers:{apikey:key,"x-herocon-analytics-key":secret,"Content-Type":"application/json"}};
}
async function db(path:string,options:RequestInit={}){
 const c=config();const response=await fetch(c.url+path,{...options,headers:{...c.headers,...options.headers},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error("Analytics storage request failed ("+response.status+")");
 return response;
}
export async function recordAnalytics(event:NonNullable<ReturnType<typeof analyticsEvent>>,request:Request){
 const code=request.headers.get("x-vercel-ip-country")||"Unknown";
 await db("herocon_analytics_events?on_conflict=id",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify({...event,device:deviceClass(request.headers.get("user-agent")||""),country:/^[A-Z]{2}$/.test(code)?code:"Unknown"})});
}
export async function analyticsSummary(days:number):Promise<AnalyticsSummary>{
 const r=await db("rpc/herocon_analytics_summary",{method:"POST",body:JSON.stringify({p_days:days})});
 const result=await r.json() as AnalyticsSummary;
 if(typeof result.active!=="number"||!Array.isArray(result.series))throw Error("Analytics summary unavailable");
 // Conversion RPC is additive and remains optional until its migration is applied.
 try{const c=await db("rpc/herocon_conversion_summary",{method:"POST",body:JSON.stringify({p_days:days})});result.conversion=await c.json() as ConversionSummary;}catch{result.conversion=null;}
 return result;
}
export async function pruneAnalytics(){await db("herocon_analytics_events?occurred_at=lt."+encodeURIComponent(new Date(Date.now()-30*86400000).toISOString()),{method:"DELETE",headers:{Prefer:"return=minimal"}});}
