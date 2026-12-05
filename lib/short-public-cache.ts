/** Bounded, per-runtime promise cache for PUBLIC catalogue computations only.
 * No account, checkout, inventory checks or personalised data may use this.
 * Short expiry means supplier reference data is refreshed promptly.
 */
export function shortPublicCache<T>(limit=12,ttlMs=25000,now=()=>Date.now()){
 const entries=new Map<string,{expires:number;value:Promise<T>}>();
 return function read(key:string,load:()=>Promise<T>):Promise<T>{
  const old=entries.get(key);
  if(old&&old.expires>now()){entries.delete(key);entries.set(key,old);return old.value;}
  entries.delete(key);
  const entry={expires:now()+ttlMs,value:Promise.resolve().then(load)};
  entries.set(key,entry);
  while(entries.size>limit){const first=entries.keys().next().value;if(first===undefined)break;entries.delete(first);}
  void entry.value.catch(()=>{if(entries.get(key)===entry)entries.delete(key);});
  return entry.value;
 };
}
