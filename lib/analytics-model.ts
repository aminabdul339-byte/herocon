export type CountRow={label:string;count:number;name?:string};
export type ConversionSummary={events:CountRow[];homeSessions:number;homeActionSessions:number;productSessions:number;outboundProductSessions:number};
export type AnalyticsSummary={conversion?:ConversionSummary|null;active:number;sessions:number;views:number;productViews:number;finderViews:number;series:{bucket:string;views:number;sessions:number}[];pages:CountRow[];products:CountRow[];sources:CountRow[];devices:CountRow[];countries:CountRow[];livePages:CountRow[];generatedAt:string;firstRecorded:string|null};
export const PRIVACY_KEY="herocon-privacy-preferences-v1";
export const PRIVACY_EVENT="herocon-privacy-change";
export const CRO_RETURN_KEY="herocon-analytics-return-day-v1";
export const CRO_KINDS=["home_business","home_personal","home_finder","home_product","catalogue_search","category_select","marketplace_click","agent_click","source_copy","returning_visit"] as const;
export type CroKind=typeof CRO_KINDS[number];
export function isCroKind(x:unknown):x is CroKind{return typeof x==="string"&&(CRO_KINDS as readonly string[]).includes(x);}
export function validEventKind(kind:unknown,path:string){if(kind==="view"||kind==="heartbeat")return true;if(!isCroKind(kind))return false;if(kind.startsWith("home_"))return path==="/";if(kind==="catalogue_search"||kind==="category_select")return ["/","/search","/shop-for-yourself"].includes(path);if(kind==="marketplace_click"||kind==="agent_click"||kind==="source_copy")return product.test(path)||path==="/find-product";return kind==="returning_visit";}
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
 if(typeof x.id!=="string"||!uuid.test(x.id)||typeof x.session!=="string"||!uuid.test(x.session)||typeof x.path!=="string"||!analyticsPath(x.path)||!validEventKind(x.kind,x.path)||typeof x.source!=="string"||!["Direct","Search","Social","Referral"].includes(x.source))return null;
 return {id:x.id,session_id:x.session,path:x.path,kind:x.kind,source:x.source};
}
export function deviceClass(ua:string){return /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?"Tablet":/Mobi|iPhone|Android/i.test(ua)?"Mobile":ua?"Desktop":"Other";}
export function isAutomated(ua:string){return !ua||/bot\b|crawler|spider|headless|curl|python-requests|wget|preview/i.test(ua);}
