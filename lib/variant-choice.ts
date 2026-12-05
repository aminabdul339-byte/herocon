export type VariantChoice={key:string;label:string;image?:string|null;available:boolean;attributes:{name:string;value:string}[]};
export const optionName=(name:string)=>{
 const n=name.trim();
 if(/^(colou?r|colou?r classification|颜色|顏色|色号)$/i.test(n))return "Colour";
 if(/^(size|shoe size|尺码|尺寸|tamaño)$/i.test(n))return "Size";
 if(/^(style|款式)$/i.test(n))return "Style";
 return n;
};
export function choiceAttributes(row:VariantChoice){
 const attrs=new Map<string,string>();
 for(const a of row.attributes){if(a.name.trim()&&a.value.trim())attrs.set(optionName(a.name),a.value.trim());}
 if(!attrs.size)attrs.set("Option",row.label||row.key);
 return attrs;
}
const rank=(n:string)=>n==="Colour"?0:n==="Style"?1:n==="Size"?3:2;
export function variantGroups(rows:VariantChoice[],active?:VariantChoice){
 const prepared=rows.map(row=>({row,attrs:choiceAttributes(row)}));
 const selected=active?choiceAttributes(active):new Map<string,string>();
 const names=[...new Set(prepared.flatMap(p=>[...p.attrs.keys()]))].sort((a,b)=>rank(a)-rank(b));
 return names.map((name,index)=>{
  const previous=names.slice(0,index);
  const values=[...new Set(prepared.map(p=>p.attrs.get(name)).filter((v):v is string=>Boolean(v)))];
  return {name,selected:selected.get(name),options:values.map(value=>{
   const matches=prepared.filter(p=>p.attrs.get(name)===value);
   const eligible=matches.filter(p=>p.row.available&&previous.every(n=>!selected.has(n)||p.attrs.get(n)===selected.get(n)));
   const score=(p:typeof prepared[number])=>names.slice(index+1).reduce((s,n)=>s+(selected.has(n)&&selected.get(n)===p.attrs.get(n)?1:0),0);
   const best=[...eligible].sort((a,b)=>score(b)-score(a))[0];
   const image=best?.row.image||matches.find(p=>p.row.image)?.row.image;
   return {value,target:best?.row.key,image:image||undefined};
  })};
 });
}
