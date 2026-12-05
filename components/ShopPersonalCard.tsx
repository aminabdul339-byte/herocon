"use client";
import {memo} from "react";
import ProductCard from "@/components/ProductCard";
import type {Product} from "@/lib/types";
import type {EnrichedPersonalProduct} from "@/lib/personal-shop-enrichment";
import {shopPrice,priceIsConverted,type ShopFxRates} from "@/lib/shop-price";

/** Both personal edits deliberately reuse the SAME card as Start a Business.
 * Only the destination, recorded price and marketplace copy differ.
 */
function ShopPersonalCard({product,rates,audience,eager=false}:{product:EnrichedPersonalProduct;rates:ShopFxRates;audience:"women"|"men";eager?:boolean}){
 const href="/shop-for-yourself/"+encodeURIComponent(product.id)+"?audience="+audience;
 const original=product.originalUrl.toLowerCase();
 const marketplace=original.includes("weidian.com")?"Weidian":
  original.includes("taobao.com")?"Taobao":
  original.includes("1688.com")?"1688":
  original.includes("tmall.com")?"Tmall":"Marketplace";
 const record:Product={
  doppelProductId:product.id,
  title:product.name,
  category:product.category,
  imageUrl:product.imageUrl,
  images:product.savedDetails?.photos||[],
  sellerName:product.savedDetails?.sellerName||undefined,
  variantCount:product.savedDetails?.variantCount||0,
  hasPartnerDetails:Boolean(product.savedDetails),
  sourceMarketplace:marketplace,
  originalMarketplaceUrl:product.originalUrl
 };
 const note=priceIsConverted(product)?"":"Reference price";
 return <ProductCard
   product={record}
   eager={eager}
   titleOverride={product.name}
   hrefOverride={href}
   priceOverride={shopPrice(product,rates)}
   priceNoteOverride={note}
   sourceLabelOverride={"Source: "+marketplace}
 />;
}

export default memo(ShopPersonalCard);
