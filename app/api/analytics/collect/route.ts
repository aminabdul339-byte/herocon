import {NextResponse} from "next/server";
import {analyticsEvent,isAutomated} from "@/lib/analytics-model";
import {recordAnalytics} from "@/lib/analytics-store";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 // This endpoint accepts only first-party browser events, not URLs, user names,
 // search terms, arbitrary metadata or identifiers taken from account records.
 const origin=request.headers.get("origin");
 if(!origin||origin!==new URL(request.url).origin||request.headers.get("sec-fetch-site")==="cross-site")return new NextResponse(null,{status:403});
 if(isAutomated(request.headers.get("user-agent")||""))return new NextResponse(null,{status:204});
 try{
  const length=Number(request.headers.get("content-length")||0);
  if(length>1024)return new NextResponse(null,{status:413});
  const raw=await request.text();if(raw.length>1024)return new NextResponse(null,{status:413});
  const event=analyticsEvent(JSON.parse(raw));if(!event)return new NextResponse(null,{status:400});
  // Preview and local traffic must never contaminate production measurements.
  if(!["herocon.store","www.herocon.store"].includes(new URL(request.url).hostname))return new NextResponse(null,{status:204,headers:{"Cache-Control":"no-store"}});
  await recordAnalytics(event,request);
  return new NextResponse(null,{status:204,headers:{"Cache-Control":"no-store"}});
 }catch{return new NextResponse(null,{status:503,headers:{"Cache-Control":"no-store"}});}
}
