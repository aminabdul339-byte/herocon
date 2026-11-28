// Recorded option groups are not a verified SKU matrix.
export type PreviewGroup={name:string;options:{name:string;image:string|null;disabled:boolean}[]};
export type PreviewRow={key:string;label:string;image?:string;attributes:{name:string;value:string}[]};
function groupLabel(name:string):string {
 if(/colou?r|颜色|顏色|色号|color/i.test(name))return "Colour";
 if(/size|尺码|尺寸|tamaño/i.test(name))return "Size";
 if(/style|款式/i.test(name))return "Style";
 return name;
}
export function personalOptionRows(groups:PreviewGroup[]):PreviewRow[]{
 let rows:PreviewRow[]=[{key:"preview",label:"",attributes:[]}];
 for(const group of groups){
  const enabled=group.options.filter(o=>!o.disabled&&o.name.trim());
  if(!enabled.length)return [];
  const name=groupLabel(group.name);
  rows=rows.flatMap(row=>enabled.map((o,i)=>{
   const attributes=[...row.attributes,{name,value:o.name}];
   return {key:row.key+"-"+i,label:attributes.map(a=>a.value).join(" / "),image:row.image||(o.image?.startsWith("https://")?o.image:undefined),attributes};
  }));
 }
 return groups.length?rows:[];
}
