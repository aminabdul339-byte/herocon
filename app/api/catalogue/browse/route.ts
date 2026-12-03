import {NextRequest,NextResponse} from "next/server";
import {businessBrowse,businessCards,BROWSE_PAGE_SIZE} from "@/lib/business-browse";
import {personalBrowse,personalCards,PER_PAGE} from "@/lib/personal-browse";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const params=request.nextUrl.searchParams;
 const kind=params.get("kind");
 const page=Number(params.get("page"));
 if(!Number.isSafeInteger(page)||page<1||page>100000||!(kind==="business"||kind==="personal"))return NextResponse.json({error:"Invalid catalogue request"},{status:400});
 try{
  if(kind==="business"){
   const {products,isDefaultEdit}=await businessBrowse({q:(params.get("q")||"").slice(0,160),category:(params.get("category")||"").slice(0,80),collection:params.get("collection")||"",sort:params.get("sort")||""});
   const items=await businessCards(products.slice((page-1)*BROWSE_PAGE_SIZE,page*BROWSE_PAGE_SIZE),isDefaultEdit);
   return NextResponse.json({items,total:products.length,nextPage:page*BROWSE_PAGE_SIZE<products.length?page+1:null},{headers:{"Cache-Control":"private, no-store"}});
  }
  const {matching}=await personalBrowse({audience:params.get("audience")==="men"?"men":"women",category:(params.get("category")||"All").slice(0,40),q:(params.get("q")||"").slice(0,120),sort:params.get("sort")==="name"?"name":"featured",page});
  const items=await personalCards(matching.slice((page-1)*PER_PAGE,page*PER_PAGE));
  return NextResponse.json({items,total:matching.length,nextPage:page*PER_PAGE<matching.length?page+1:null},{headers:{"Cache-Control":"private, no-store"}});
 }catch(error){console.error("[catalogue-browse]",error instanceof Error?error.name:"unknown");return NextResponse.json({error:"Unable to load products"},{status:503});}
}
