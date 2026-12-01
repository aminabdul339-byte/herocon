import {NextResponse} from "next/server";
import {currentCustomer} from "@/lib/customer-auth";
import {isOwnerPremiumCustomer} from "@/lib/owner-premium";
import {analyticsSummary,pruneAnalytics} from "@/lib/analytics-store";
import {findPersonalProduct} from "@/lib/personal-shop";
import {getBrowseProducts} from "@/lib/catalogue-server";
import {productId,cleanTitle} from "@/lib/catalogue";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const headers={"Cache-Control":"private, no-store"};
 if(!isOwnerPremiumCustomer(await currentCustomer()))return NextResponse.json({error:"Owner sign-in required"},{status:403,headers});
 const d=Number(new URL(request.url).searchParams.get("days"));const days=d===1||d===30?d:7;
 try{
  const result=await analyticsSummary(days);
  // Resolve public product titles only from existing catalogue records.
  const all=[...result.products,...result.pages,...result.livePages];
  const business=all.some(p=>p.label.startsWith("/product/"))?await getBrowseProducts().catch(()=>[]):[];
  const names=new Map(business.map(p=>["/product/"+productId(p),cleanTitle(p)]));
  for(const row of all){
   if(row.label.startsWith("/shop-for-yourself/"))row.name=findPersonalProduct(row.label.split("/").pop()||"")?.name;
   else row.name=names.get(row.label);
  }
  if(new URL(request.url).searchParams.get("prune")==="1")await pruneAnalytics().catch(()=>{});
  return NextResponse.json(result,{headers});
 }catch{return NextResponse.json({error:"Analytics storage is temporarily unavailable."},{status:503,headers});}
}
