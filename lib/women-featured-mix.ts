/** Stable, paginated editorial mix; never add, remove or duplicate catalogue rows. */
type Row={id:string;name:string;category:string;source:string;collectedDetails?:{sellerName?:string|null}};
export const isZaba=(p:Row)=>p.source==="zaba-women-20261127"||/^zaba(?:\b|[\u3400-\u9fff])/i.test((p.collectedDetails?.sellerName||"").trim());
const seller=(p:Row)=>(p.collectedDetails?.sellerName?.trim()||p.source||"unknown").toLowerCase().normalize("NFKC");
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function roundRobin<T>(pools:T[][]):T[]{const result:T[]=[];for(let i=0;i<Math.max(0,...pools.map(p=>p.length));i++)for(const p of pools)if(i<p.length)result.push(p[i]);return result}
function variety<T extends Row>(items:T[],category:(p:T)=>string):T[]{
 const groups=new Map<string,Map<string,T[]>>();
 for(const p of items){const c=category(p),s=seller(p);if(!groups.has(c))groups.set(c,new Map());const g=groups.get(c)!;if(!g.has(s))g.set(s,[]);g.get(s)!.push(p)}
 const sort=(x:T,y:T)=>hash("women-edit-dec03|"+x.id)-hash("women-edit-dec03|"+y.id)||x.id.localeCompare(y.id);
 const categories=[...groups.keys()].sort((a,b)=>a.localeCompare(b));
 return roundRobin(categories.map(c=>{const g=groups.get(c)!;return roundRobin([...g.keys()].sort((a,b)=>a.localeCompare(b)).map(s=>g.get(s)!.sort(sort)))}));
}
export function mixWomenFeatured<T extends Row>(products:readonly T[],category:(p:T)=>string):T[]{
 const z=variety(products.filter(isZaba),category),other=variety(products.filter(p=>!isZaba(p)),category);
 const result:T[]=[];let zi=0,oi=0;
 for(let i=0;i<products.length;i++){
  const wantZaba=zi<Math.round((i+1)*0.45);
  if(zi<z.length&&(wantZaba||oi>=other.length))result.push(z[zi++]);
  else if(oi<other.length)result.push(other[oi++]);
 }
 return result;
}
