export type CountRow={label:string;count:number;name?:string};
export type AnalyticsSummary={active:number;sessions:number;views:number;productViews:number;finderViews:number;series:{bucket:string;views:number;sessions:number}[];pages:CountRow[];products:CountRow[];sources:CountRow[];devices:CountRow[];countries:CountRow[];livePages:CountRow[];generatedAt:string;firstRecorded:string|null};
export const PRIVACY_KEY="herocon-privacy-preferences-v1";
export const PRIVACY_EVENT="herocon-privacy-change";
export const SESSION_KEY="herocon-analytics-session-v1";
const product=/^\/(?:product|shop-for-yourself)\/[A-Za-z0-9_-]{1,100}$/;
const publicPages=new Set(["/","/search","/shop-for-yourself","/find-product","/start-a-business","/how-it-works","/how-sourcing-works","/membership","/cart","/saved","/contact"]);
export function analyticsPath(p:string){return publicPages.has(p)||product.test(p)||/^\/(?:category|seller)\/[A-Za-z0-9_-]{1,100}$/.test(p)?p:null;}
export function trafficSource(referrer:string,host:string){
 try{const h=new URL(referrer).hostname.toLowerCase();if(h===host||h==="herocon.store"||h==="www.herocon.store")return "Direct";
 if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|baidu\.com)$/.test(h))return "Search";
 if(/(^|\.)(instagram\.com|facebook\.com|tiktok\.com|pinterest\.com|x\.com|twitter\.com|reddit\.com|linkedin\.com|youtube\.com|t\.co)$/.test(h))return "Social";
 return "Referral";}catch{return "Direct";}
}
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function analyticsEvent(value:unknown){
 if(!value||typeof value!=="object")return null;
 const x=value as Record<string,unknown>;
 if(typeof x.id!=="string"||!uuid.test(x.id)||typeof x.session!=="string"||!uuid.test(x.session)||typeof x.path!=="string"||!analyticsPath(x.path)||!(x.kind==="view"||x.kind==="heartbeat")||typeof x.source!=="string"||!["Direct","Search","Social","Referral"].includes(x.source))return null;
 return {id:x.id,session_id:x.session,path:x.path,kind:x.kind,source:x.source};
}
export function deviceClass(ua:string){return /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?"Tablet":/Mobi|iPhone|Android/i.test(ua)?"Mobile":ua?"Desktop":"Other";}
export function isAutomated(ua:string){return !ua||/bot\b|crawler|spider|headless|curl|python-requests|wget|preview/i.test(ua);}
