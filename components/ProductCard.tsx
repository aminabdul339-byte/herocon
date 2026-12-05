"use client";
import Link from "next/link";
import {ArrowIcon} from "@/components/ArrowIcon";
import {memo,useEffect,useMemo,useState} from "react";
import {catalogueImageSrcSet,CARD_IMAGE_SIZES} from "@/lib/catalogue-image";
import {cleanTitle,productId,productPrice} from "@/lib/catalogue";
import type {Product} from "@/lib/types";
type CardProps={
 product:Product;large?:boolean;eager?:boolean;titleOverride?:string;
 hrefOverride?:string;priceOverride?:string;priceNoteOverride?:string;sourceLabelOverride?:string
};
function ProductCard({product,eager=false,titleOverride,hrefOverride,priceOverride,priceNoteOverride}:CardProps){
 const id=productId(product);
 const images=useMemo(()=>[...new Set([product.imageUrl,...(product.images||[])]
  .filter((url):url is string=>typeof url==="string"&&(/^https?:\/\//.test(url)||url.startsWith("/shop-for-yourself-images/"))))].slice(0,12),[product.imageUrl,product.images]);
 const [imageIndex,setImageIndex]=useState(0);
 const [originalOnly,setOriginalOnly]=useState<string|null>(null);
 const photo=images[imageIndex];
 const srcSet=useMemo(()=>photo!==originalOnly?catalogueImageSrcSet(photo):undefined,[photo,originalOnly]);
 useEffect(()=>{setImageIndex(0);setOriginalOnly(null)},[product.doppelProductId,product.imageUrl]);
 const title=titleOverride||cleanTitle(product),price=priceOverride??productPrice(product);
 const destination=hrefOverride||"/product/"+encodeURIComponent(id);
 const personal=Boolean(hrefOverride?.startsWith("/shop-for-yourself/"));
 const priceLabel=/^£\s*\d|^¥\s*\d/.test(price)?(priceNoteOverride??(personal?"Reference price":"Wholesale reference price")):"Check price with supplier";
 const hasSavedDetails=product.hasPartnerDetails===true;
 return <article className="hc-product-card hc-refined-card">
  <div className="hc-image-wrap">
   <Link prefetch={false} className="hc-card-photo-link" href={destination} aria-label={"View "+title}>{images[imageIndex]?<img key={photo+(srcSet?"-responsive":"-original")} src={photo} srcSet={srcSet} sizes={srcSet?CARD_IMAGE_SIZES:undefined} alt={title} loading={eager?"eager":"lazy"} fetchPriority={eager?"high":"auto"} decoding="async" referrerPolicy="no-referrer" onError={()=>{if(srcSet&&photo){setOriginalOnly(photo);return;}setImageIndex(current=>current+1);}}/>:<div className="hc-image-missing">Product image unavailable<br/>View product details</div>}</Link>
  </div>
  <div className="hc-card-info"><h3 title={title}><Link prefetch={false} className="hc-card-title-link" href={destination}>{title}</Link></h3><strong className="hc-price">{price}</strong>{priceLabel&&<span className="hc-price-note">{priceLabel}</span>}{hasSavedDetails&&<div className="hc-card-supplier-status"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m6.5 10 2.3 2.4 4.8-5"/></svg><span>Supplier details available</span></div>}<div className="hc-card-bottom"><Link prefetch={false} href={destination}>Explore product <ArrowIcon direction="right"/></Link></div></div>
 </article>;
}
export default memo(ProductCard);
