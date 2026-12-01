import type {PreviewRow} from "./personal-option-preview";
export type PlanningCartLine={
 key:string;productId:string;productPath:string;title:string;image?:string;marketplaceUrl:string;variant:string;quantity:number;unitPrice:number|null;currency:"GBP";domesticFreightCny:null;planningOnly:true;
};
type Base={productId:string;productPath:string;title:string;image?:string;marketplaceUrl:string};
export function planningCartRows(base:Base,options:PreviewRow[],quantities:Record<string,number>,active:PreviewRow|undefined,referenceGBP:number|null):PlanningCartLine[]{
 const chosen=options.filter(v=>Number.isInteger(quantities[v.key])&&quantities[v.key]>0);
 const rows=chosen.length?chosen:active&&options.some(v=>v.key===active.key)?[active]:[];
 return rows.map(v=>({...base,key:base.marketplaceUrl+"::plan::"+JSON.stringify(v.attributes.map(a=>[a.name,a.value])),image:v.image||base.image,variant:v.attributes.map(a=>a.name+": "+a.value).join(" / ")||v.label,quantity:chosen.length?Math.min(999,quantities[v.key]):1,unitPrice:typeof referenceGBP==="number"&&Number.isFinite(referenceGBP)&&referenceGBP>=0?referenceGBP:null,currency:"GBP",domesticFreightCny:null,planningOnly:true}));
}
