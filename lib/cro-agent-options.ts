import "server-only";
import {agents,resolveAgentLink} from "./agents";
import {normalizeMarketplaceLink} from "./marketplace-links";
import type {Product} from "./types";
const names:Record<string,string>={sugargoo:"Sugargoo",superbuy:"Superbuy",cssbuy:"CSSBuy",kakobuy:"Kakobuy",oopbuy:"Oopbuy",hipobuy:"Hipobuy",litbuy:"Litbuy",lovegobuy:"Lovegobuy",usfans:"USFans",joyagoo:"Joyagoo",mulebuy:"Mulebuy",basetao:"Basetao"};
export function croAgentOptions(p:Product){
 if(!normalizeMarketplaceLink(p.originalMarketplaceUrl))return [];
 return agents.flatMap(a=>{
  if(!a.enabled)return [];
  const raw=resolveAgentLink(a.id,p);if(!raw)return [];
  try{const u=new URL(raw);const host=u.hostname.toLowerCase();if(u.protocol!=="https:"||u.username||u.password||u.port||!(host===a.id+".com"||host.endsWith("."+a.id+".com")))return [];
  return [{id:a.id,label:names[a.id]||a.name,href:u.href}];}catch{return [];}
 });
}
