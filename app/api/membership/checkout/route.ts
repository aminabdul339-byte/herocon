import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export async function POST(){return NextResponse.json({error:"Paid memberships have been discontinued. All available account features are free.",code:"MEMBERSHIP_RETIRED"},{status:410,headers:{"Cache-Control":"private, no-store"}});}
