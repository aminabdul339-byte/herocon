/** Presentation-only cleanup; leave original supplier data untouched. */
export function personalCardTitle(raw:string,id?:string):string{
 const selected:Record<string,string>={"sg-taobao-dbd210ccb0be3d7bccaf9234":"Merino Knit Cardigan","zaba-859016463823":"Velvet Hoodie & Wide-Leg Trousers","zaba-972440775208":"Soft V-Neck Knit Top"};
 if(id&&selected[id])return selected[id];
 const cleaned=raw.replace(/\b(?:20\d{2}\s*(?:spring|summer|autumn|winter)?\s*(?:new)?|new style|new arrival|European and American(?: style)?|American and European(?: style)?|factory direct|cross-border|check store for more|high quality|hot selling|fashion personality)\b/gi," ").replace(/\s+(?:E?\d{6,12})(?:[ /-]+E?\d{6,12})*\s*$/i,"").replace(/\s+/g," ").replace(/^[\s,;:-]+|[\s,;:-]+$/g,"");
 return cleaned||raw;
}
