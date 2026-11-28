import "server-only";
import source from "@/data/catalogue-detail-names.json";
import {normalizeMarketplaceLink} from "./marketplace-links";
import type {Product} from "./types";
type NameRow={url:string;image:string;title:string;status:string;original?:string;fallback?:string;variants?:number;photos?:number};
const index=source as unknown as {business:Record<string,NameRow>;personal:Record<string,NameRow>;summary:Record<string,unknown>};
export function savedAuditedTitle(collection:"business"|"personal",id:string,url:unknown,image?:string):string|undefined{
 const r=index[collection][id];return r&&r.status!=="failed"&&r.title&&r.url===normalizeMarketplaceLink(url)?(r.image===(image||"")?r.title:r.fallback):undefined;
}
export function withAuditedBusinessName(p:Product):Product{
 if(p.discoverySource==="customer-link-search"&&p.displayTitle)return p;
 const auditedTitle=savedAuditedTitle("business",p.doppelProductId||"",p.originalMarketplaceUrl,p.imageUrl);
 return auditedTitle?{...p,auditedTitle}:p;
}
export const nameAuditSummary=index.summary;

export function savedOriginalListingTitle(collection:"business"|"personal",id:string,url:unknown):string|undefined{const r=index[collection][id];return r&&r.status!=="failed"&&r.url===normalizeMarketplaceLink(url)?r.original:undefined;}

/** Build-time evidence from saved supplier snapshots, not a mere imported thumbnail. */
export function hasSavedPersonalEnrichment(id:string,url:unknown):boolean{
 const r=index.personal[id];return Boolean(r&&r.status==="saved"&&r.url===normalizeMarketplaceLink(url)&&(r.variants??0)>0&&(r.photos??0)>1);
}
