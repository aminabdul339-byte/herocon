// Only previously observed, explicitly approved public supplier image CDNs.
 // Other origins, signed images and original product galleries stay untouched.
export const CARD_IMAGE_HOSTS=["img.alicdn.com","si.geilicdn.com"] as const;
export const CARD_IMAGE_WIDTHS=[384,640,828,1080] as const;
export const CARD_IMAGE_SIZES="(max-width: 760px) 46vw, (max-width: 1100px) 31vw, 280px";
export function catalogueImageSrcSet(src:string|undefined):string|undefined{
 if(!src)return;
 try{
  const u=new URL(src);
  if(u.protocol!=="https:"||u.username||u.password||u.port||!CARD_IMAGE_HOSTS.some(host=>host===u.hostname))return;
  // Do not proxy arbitrary non-image URLs or nonpublic signed requests.
  if(!/\.(?:jpe?g|png|webp)$/i.test(u.pathname)||u.search.length>180||src.length>1500)return;
  if(u.search&&!(u.hostname==="si.geilicdn.com"&&/^\?imageMogr2\//.test(u.search)))return;
  return CARD_IMAGE_WIDTHS.map(w=>"/_next/image?url="+encodeURIComponent(src)+"&w="+w+"&q=75 "+w+"w").join(", ");
 }catch{return;}
}
