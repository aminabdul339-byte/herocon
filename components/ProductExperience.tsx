"use client";
import {ArrowIcon} from "@/components/ArrowIcon";
import {useEffect,useMemo,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import SourceActions,{type AgentOption} from "@/components/SourceActions";
import {SaveFindButton} from "@/components/SavedFinds";
import {ExternalArrowIcon} from "@/components/ShopIcons";
import {variantsFor} from "@/lib/catalogue";
import {normalizeMarketplaceLink} from "@/lib/marketplace-links";
import {personalDisplayLink} from "@/lib/personal-display-link";
import {planningCartRows} from "@/lib/personal-cart-plan";
import type {PreviewRow} from "@/lib/personal-option-preview";
import {useCart,type CartItem,PENDING_CART_KEY} from "@/components/CartProvider";
import type {Product} from "@/lib/types";
import type {DisplaySupplierDetails} from "@/lib/marketplace-source-enrichment";
import {supplierAvailability} from "@/lib/supplier-availability";
import {cleanSellerDescription,sellerSpecificationOverview} from "@/lib/supplier-description";

type ForexRate={rate:number;date:string};
const formatCNY=(amount:number)=>"¥"+amount.toFixed(2);
const formatGBP=(amount:number)=>"£"+amount.toFixed(2);

export default function ProductExperience({product,id,title,images,price,buckydropEnabled=false,initialSource,initialFx,sourceLookupFailed=false,gbpOnly=false,customProductPath,fulfillbotPilotOwner=false,ownerDirectBuy=false,wholesale=false,displayListingUrl,previewRows,agentOptions=[]}:{product:Product;id:string;title:string;images:string[];price:string;buckydropEnabled?:boolean;initialSource?:DisplaySupplierDetails;initialFx?:ForexRate;sourceLookupFailed?:boolean;gbpOnly?:boolean;customProductPath?:string;fulfillbotPilotOwner?:boolean;ownerDirectBuy?:boolean;wholesale?:boolean;displayListingUrl?:string;previewRows?:PreviewRow[];agentOptions?:AgentOption[]}){
 const router=useRouter();
 const {addItems,account,hydrated,refreshAccount}=useCart();
 const originalVariants=useMemo(()=>variantsFor(product),[product]);
 const colours=[...new Set([...(product.colours||[]),...originalVariants.map(v=>v.colour).filter((x):x is string=>!!x)])];
 const sizes=[...new Set([...(product.sizes||[]),...originalVariants.map(v=>v.size).filter((x):x is string=>!!x)])];
 const styles=[...new Set([...(product.styles||[]),...originalVariants.map(v=>v.style).filter((x):x is string=>!!x)])];
 const [colour,setColour]=useState(colours[0]),[size,setSize]=useState(sizes[0]),[style,setStyle]=useState(styles[0]);
 const [image,setImage]=useState(0),[badImages,setBadImages]=useState<string[]>([]);
 const [activeSku,setActiveSku]=useState("");
 const [quantities,setQuantities]=useState<Record<string,number>>({});
 const galleryTouch=useRef<{x:number;y:number}|null>(null);
 const [showAllPhotos,setShowAllPhotos]=useState(false);
 const [showAllDetailPhotos,setShowAllDetailPhotos]=useState(false);
 const [singleQuantity,setSingleQuantity]=useState(1);
 const [cartMessage,setCartMessage]=useState("");
 const [showFullDescription,setShowFullDescription]=useState(false);
 const [fx,setFx]=useState<ForexRate|null>(initialFx||null);

 useEffect(()=>{
  if((!initialSource&&product.priceCNY==null&&!originalVariants.some(v=>v.priceCNY!=null))||initialFx)return;
  const controller=new AbortController();
  fetch("/api/fx/cny-gbp",{signal:controller.signal})
   .then(async response=>{if(!response.ok)throw Error("Exchange rate unavailable");return response.json();})
   .then(data=>{if(!controller.signal.aborted&&typeof data.rate==="number"&&data.rate>0&&data.rate<0.5&&typeof data.date==="string")setFx({rate:data.rate,date:data.date});})
   .catch(()=>{if(!controller.signal.aborted)setFx(null);});
  return ()=>controller.abort();
 },[buckydropEnabled,initialFx,initialSource,product.priceCNY,originalVariants]);
 const dualPrice=(cny:number)=>(gbpOnly||wholesale)?(fx?formatGBP(cny*fx.rate):formatCNY(cny)):formatCNY(cny)+(fx?" ≈ "+formatGBP(cny*fx.rate):"");

 // Partner details are merged server-side from permanent storage. Never call a
 // billable partner endpoint merely because a customer opened the product page.
 const source=initialSource||null;
 const marketplace=normalizeMarketplaceLink(product.originalMarketplaceUrl)||normalizeMarketplaceLink(source?.originalUrl);
 const listing=marketplace||personalDisplayLink(displayListingUrl);
 const displayOnly=Boolean(listing&&!marketplace);
 const sellerName=source?.sellerName||product.sellerName;
 const possibleOptions=previewRows||[];
 const previewOnly=possibleOptions.length>0;
 const browseOnly=displayOnly||previewOnly;
 const activePreview=possibleOptions.find(v=>v.key===activeSku)||possibleOptions[0];
 const defaultSku=source?.variants.find(v=>v.stock===null||v.stock>0)||source?.variants[0];
 const sourceVariant=source?.variants.find(v=>v.skuCode===activeSku)||defaultSku;
 const selectedRows=source?.variants.filter(v=>(quantities[v.skuCode]||0)>0)||[];
 const totalUnits=selectedRows.reduce((sum,v)=>sum+(quantities[v.skuCode]||0),0);
 const subtotal=selectedRows.reduce((sum,v)=>sum+(v.price||0)*(quantities[v.skuCode]||0),0);
 const hasUnknownPrice=selectedRows.some(v=>v.price==null);
 const minOrder=source?.moq!=null&&source.moq>0?source.moq:null;
 const matchingSkus=source?.variants||[];
 const originalMatching=originalVariants.find(v=>(!colour||!v.colour||v.colour===colour)&&(!size||!v.size||v.size===size)&&(!style||!v.style||v.style===style)&&v.available!==false);
 const sellerImages=source?.images.length?source.images:images;
 const gallery=[...new Set([...(activePreview?.image?[activePreview.image]:[]),...(activeSku||!source?[source?sourceVariant?.image:originalMatching?.image]:[]),...images,...sellerImages,sourceVariant?.image].filter((x):x is string=>!!x))].filter(x=>!badImages.includes(x));
 const chosenIndex=Math.min(image,Math.max(0,gallery.length-1));
 const priceCNY=sourceVariant?.price??source?.offerPrice??source?.listPrice;
 const variantPrices=(source?.variants||[]).map(v=>v.price).filter((x):x is number=>x!=null&&Number.isFinite(x));
 const minPrice=variantPrices.length?Math.min(...variantPrices):null;
 const maxPrice=variantPrices.length?Math.max(...variantPrices):null;
 const priceRange=minPrice!=null&&maxPrice!=null?(minPrice===maxPrice?dualPrice(minPrice):
  (gbpOnly||wholesale)?(fx?formatGBP(minPrice*fx.rate)+" – "+formatGBP(maxPrice*fx.rate):formatCNY(minPrice)+" – "+formatCNY(maxPrice)):
  formatCNY(minPrice)+" – "+formatCNY(maxPrice)+(fx?" ≈ "+formatGBP(minPrice*fx.rate)+" – "+formatGBP(maxPrice*fx.rate):"")):null;
 const cataloguePrice=price&&price!=="View marketplace price"?price:"Price to be confirmed";
 const recordedVariantPriceCNY=originalMatching?.priceCNY??product.priceCNY;
 const priceLabel=source?((gbpOnly||wholesale)&&!fx&&cataloguePrice!=="Price to be confirmed"&&!activeSku?cataloguePrice:source.variants.length>0&&!sourceVariant?"Option unavailable":
  activeSku&&sourceVariant?.price!=null?dualPrice(sourceVariant.price):priceRange||
  (priceCNY!=null?dualPrice(priceCNY):cataloguePrice)):
  cataloguePrice;
 const {conflict:stockConflict,outOfStock}=supplierAvailability(source);
 const detailImages=(customProductPath?.startsWith("/shop-for-yourself/")?[...(product.detailImages||[]),...(source?.detailImages||[])]:source?.detailImages?.length?source.detailImages:product.detailImages||[])
   .filter((url,i,all)=>all.indexOf(url)===i);
 const skuOptions=new Map<string,Set<string>>();
 for(const variant of source?.variants||[])for(const option of variant.options){
  if(!skuOptions.has(option.name))skuOptions.set(option.name,new Set());
  skuOptions.get(option.name)?.add(option.value);
 }
 const savedProps=source?.productProps?.length?source.productProps:product.sourceSpecs||[];
 const attributes=new Map<string,{name:string;values:Set<string>}>();
 const addAttribute=(name:string,value:string)=>{
  if(!name.trim()||!value.trim())return;
  const key=name.trim().toLocaleLowerCase();
  if(!attributes.has(key))attributes.set(key,{name:name.trim(),values:new Set()});
  attributes.get(key)?.values.add(value.trim());
 };
 for(const p of savedProps)addAttribute(p.name,p.value);
 for(const [name,values] of skuOptions)for(const value of values)addAttribute(name,value);
 const detailAttributes=[...attributes.values()].map(({name,values})=>({
  name,value:[...values].join(", ")
 }));
 const description=cleanSellerDescription(source?.descriptionText||product.descriptionText||"");
 const descriptionOriginalLanguage=/[\u3400-\u9fff]/.test(description);
 const sellerOverview=sellerSpecificationOverview(detailAttributes,product.category);
 const updatePreviewQuantity=(key:string,delta:number)=>{
  setActiveSku(key);setImage(0);setCartMessage("");
  setQuantities(previous=>({...previous,[key]:Math.max(0,Math.min(999,(previous[key]||0)+delta))}));
 };
 const updateQuantity=(skuCode:string,delta:number)=>{
  const variant=source?.variants.find(v=>v.skuCode===skuCode);
  if(!variant||outOfStock||variant.stock===0)return;
  setActiveSku(skuCode);
  setImage(0);
  setCartMessage("");
  setQuantities(previous=>{
   const current=previous[skuCode]||0;
   const next=Math.max(0,Math.min(variant.stock??999,current+delta));
   return {...previous,[skuCode]:next};
  });
 };

 async function handleCart(buyNow:boolean){
  // Catalogue-only items can still be saved to a draft cart. Live checkout
  // remains disabled; final selected SKU, price and stock require a fresh check.
  if(browseOnly&&buyNow){setCartMessage("Please confirm the options on the original listing.");return;}
  if(!listing){setCartMessage("This product does not have a direct marketplace link.");return;}
  if(outOfStock){setCartMessage("The seller currently lists this product as unavailable.");return;}
  const productPath=customProductPath|| (id==="linked-product"?"/find-product?url="+encodeURIComponent(listing):"/product/"+encodeURIComponent(id));
  const common={productId:id,productPath,title,image:gallery[chosenIndex]||product.imageUrl,marketplaceUrl:listing,domesticFreightCny:source?.chinaDomesticFreight??null};
  let rows:CartItem[]=[];
  if(previewOnly){
   rows=planningCartRows(common,possibleOptions,quantities,activePreview,product.priceGBP??null);
  }else if(source&&source.variants.length>0){
   const chosen=selectedRows.length?selectedRows:(sourceVariant&&sourceVariant.stock!==0?[sourceVariant]:[]);
   rows=chosen.map(variant=>({
    ...common,
    key:listing+"::"+variant.skuCode,
    skuCode:variant.skuCode,
    variant:variant.options.map(p=>p.name+": "+p.value).join(" / ")||variant.title,
    quantity:selectedRows.length?quantities[variant.skuCode]:1,
    unitPrice:variant.price??source.offerPrice??source.listPrice,
    currency:"CNY" as const
   }));
  }else{
   if(originalVariants.length&&!originalMatching){setCartMessage("Please choose an available option.");return;}
   const variantName=[colour&&"Colour: "+colour,size&&"Size: "+size,style&&"Style: "+style,originalMatching?.label].filter(Boolean).join(" / ");
   const fallbackCNY=originalMatching?.priceCNY;
   const fallbackPrice=fallbackCNY??originalMatching?.price??product.priceGBP??(price.startsWith("£")?Number(price.slice(1).replace(/,/g,"")):null);
   rows=[{
    ...common,
    key:listing+"::"+(originalMatching?.id||"standard"),
    variant:variantName,
    quantity:singleQuantity,
    unitPrice:source?(source.offerPrice??source.listPrice):typeof fallbackPrice==="number"&&Number.isFinite(fallbackPrice)?fallbackPrice:null,
    currency:source||fallbackCNY!=null?"CNY":"GBP"
   }];
  }
  if(displayOnly&&!previewOnly)rows=rows.map(({skuCode:_,...row})=>({...row,key:listing+"::plan::"+JSON.stringify(row.variant),planningOnly:true,domesticFreightCny:null}));
  if(!rows.length){setCartMessage("Please choose an available seller option.");return;}
  // Adding to the cart requires a FREE verified account; no membership or
  // payment is asked for until the buyer actually requests checkout.
  const verified=account.status==="checking"?await refreshAccount():account;
  if(verified.status!=="authenticated"){
   try{
    localStorage.setItem(PENDING_CART_KEY,JSON.stringify({
     version:1,rows,buyNow,requestedAt:Date.now()
    }));
   }catch{
    setCartMessage("Your browser did not allow us to save your selection before sign-up. Please enable browser storage and try again.");
    return;
   }
   const destination=buyNow?"/membership/activate?next="+encodeURIComponent("/cart?checkout=1"):"/cart";
   router.push("/account?next="+encodeURIComponent(destination));
   setCartMessage("Create a free account or sign in to keep this selection. No membership charge is required to add products.");
   return;
  }
  if(!hydrated){setCartMessage("Your cart is loading. Please try again.");return;}
  addItems(rows);
  setCartMessage(rows.length===1?"Added to your cart.":"Selected options added to your cart.");
  if(buyNow)router.push(verified.ownerPremium?"/cart":"/membership/activate?next="+encodeURIComponent("/cart?checkout=1"));
 }

 return <>
  <section className="product-layout hc-editorial-product-layout">
   <div className="hc-editorial-gallery">
    <div className={"gallery-main"+(gallery[chosenIndex]?" hc-fit-photo":"")+(id==="579377089-13"&&gallery[chosenIndex]===product.imageUrl?" hc-trim-supplier-margin":"")} onTouchStart={e=>{galleryTouch.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}} onTouchCancel={()=>{galleryTouch.current=null;}} onTouchEnd={e=>{const start=galleryTouch.current;galleryTouch.current=null;if(!start||gallery.length<2||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)setImage((chosenIndex+(dx<0?1:-1)+gallery.length)%gallery.length);}}>
     {gallery[chosenIndex]?<img src={gallery[chosenIndex]} alt={title} referrerPolicy="no-referrer" onError={()=>{const failed=gallery[chosenIndex];setBadImages(previous=>previous.includes(failed)?previous:[...previous,failed]);}}/>:<div className="hc-image-missing">Product image currently unavailable</div>}
     <span className="gallery-count">{gallery.length?chosenIndex+1:0} / {gallery.length}</span>
     {gallery.length>1&&<div className="hc-gallery-controls" aria-label="Product image gallery">
       <button type="button" aria-label="Previous product photograph" onClick={()=>setImage((chosenIndex-1+gallery.length)%gallery.length)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m15 18-6-6 6-6"/></svg></button>
       <output aria-live="polite">{String(chosenIndex+1).padStart(2,"0")} / {String(gallery.length).padStart(2,"0")}</output>
       <button type="button" aria-label="Next product photograph" onClick={()=>setImage((chosenIndex+1)%gallery.length)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m9 18 6-6-6-6"/></svg></button>
     </div>}
    </div>
    {gallery.length>1&&<div className="thumbs">{gallery.slice(0,showAllPhotos?gallery.length:8).map((src,i)=><button type="button" className={i===chosenIndex?"active":""} onClick={()=>setImage(i)} key={src}><img src={src} alt={"Product view "+(i+1)} referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/></button>)}{gallery.length>8&&<button type="button" onClick={()=>setShowAllPhotos(v=>!v)} style={{padding:9,fontWeight:700}}>{showAllPhotos?"Show fewer photos":"View all "+gallery.length+" photos"}</button>}</div>}
    {detailImages.length>0&&<a className="hc-gallery-details-link" href="#product-details">More product photos <ArrowIcon direction="down"/></a>}
   </div>
   <aside className="buy-panel">
    <p className="eyebrow">{product.category||"Product details"}</p>
    <h1>{title}</h1>
    <div className="product-price">{priceLabel}</div>
    <p className="hc-cro-detail-price-note">Supplier reference price · delivery and fees are separate</p>
    {outOfStock&&<p className="hc-source-unverified" role="status">Supplier reports unavailable</p>}
    <div className="hc-seller-row">
     <span className="supplier-title">{product.sourceMarketplace||source?.marketplace||"Marketplace"}{sellerName?" · "+sellerName:""}</span>
     {marketplace&&<a className="hc-direct-link" href={marketplace} target="_blank" rel="noopener noreferrer" data-cro-event="marketplace_click">Original listing <ExternalArrowIcon/></a>}
    </div>
    {marketplace?<><SourceActions listing={marketplace} agents={agentOptions}/>{id!=="linked-product"&&<SaveFindButton item={{path:customProductPath||"/product/"+encodeURIComponent(id),title,image:images[0]||product.imageUrl,price:cataloguePrice}}/>}</>:<div className="hc-cro-unresolved"><strong>Original listing not confirmed</strong><p>This saved catalogue record is available for reference only. Browse products with usable source links instead.</p><Link href={customProductPath?"/shop-for-yourself":"/search"}>Browse available listings <ArrowIcon direction="right"/></Link></div>}
    {!previewOnly&&source&&source.variants.length===0&&<p className="hc-source-unverified" role="status">No supplier options recorded. You can still plan this item in your cart.</p>}
    {possibleOptions.length>0?<div className="sc-supplier-variant-area">
      <div className="sc-sku-heading"><strong>Choose your options</strong><span>{possibleOptions.length.toLocaleString()} {possibleOptions[0].attributes.length>1?"possible combinations":"options"}</span></div>
      <div className="sc-sku-list" role="region" aria-label="Product variants — scroll to browse all options" tabIndex={0}>
       {possibleOptions.map(v=>{
        const quantity=quantities[v.key]||0;
        const optionImage=v.image||images[0];
        return <div key={v.key} className={"sc-sku-row"+(v.key===activePreview?.key?" active":"")}>
         <button type="button" className="sc-sku-preview" onClick={()=>{setActiveSku(v.key);setImage(0);}} aria-pressed={v.key===activePreview?.key} aria-label={"View "+v.label}>
          {optionImage?<img src={optionImage} alt={v.label} loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/>:<span className="sc-sku-image-fallback">No photo</span>}
          <span className="sc-sku-name">{v.label}</span>
         </button>
         <div className="sc-sku-numbers"><strong>{cataloguePrice}</strong><span>Reference price</span><span>Stock unknown</span></div>
         <div className="sc-sku-qty" aria-label={"Planning quantity of "+v.label}>
          <button type="button" onClick={()=>updatePreviewQuantity(v.key,-1)} disabled={quantity===0} aria-label={"Remove one "+v.label}>−</button>
          <output aria-label={"Quantity "+quantity}>{quantity}</output>
          <button type="button" onClick={()=>updatePreviewQuantity(v.key,1)} disabled={quantity>=999} aria-label={"Add one "+v.label}>+</button>
         </div>
        </div>;
       })}
      </div>
    </div>:source&&source.variants.length>0?<div className="sc-supplier-variant-area">
      <div className="sc-sku-heading"><strong>Choose your options</strong><span>{source.variants.length.toLocaleString()} options</span></div>
      {source.source==="hiobuy"&&source.variantCompleteness==="missing_ids"&&
       <p role="status" style={{fontSize:13,color:"#92531e"}}>
        This marketplace did not provide a complete set of purchasable SKU identifiers.
        Only returned options are displayed; availability may need supplier confirmation.
       </p>}
      <div className="sc-sku-list" role="region" aria-label="Product variants — scroll to browse all options" tabIndex={0}>
       {matchingSkus.map(v=>{
        const quantity=quantities[v.skuCode]||0;
        const optionImage=v.image||source.images[0]||images[0];
        const unavailable=outOfStock||v.stock===0;
        return <div key={v.skuCode} className={"sc-sku-row"+(v.skuCode===sourceVariant?.skuCode?" active":"")}>
         <button type="button" className="sc-sku-preview" onClick={()=>{setActiveSku(v.skuCode);setImage(0);}} aria-pressed={v.skuCode===sourceVariant?.skuCode} aria-label={"View "+v.title}>
          {optionImage?<img src={optionImage} alt={v.title} loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/>:<span className="sc-sku-image-fallback">No photo</span>}
          <span className="sc-sku-name">{v.options.map(p=>p.value).join(" / ")||v.title}</span>
         </button>
         <div className="sc-sku-numbers"><strong>{v.price!=null?dualPrice(v.price):"Price on request"}</strong><span>{v.stock==null?"Stock unknown":v.stock===0?"Out of stock":v.stock+" recorded in stock"}</span></div>
         <div className="sc-sku-qty" aria-label={"Quantity of "+v.title}>
          <button type="button" onClick={()=>updateQuantity(v.skuCode,-1)} disabled={quantity===0} aria-label={"Remove one "+v.title}>−</button>
          <output aria-label={"Quantity "+quantity}>{quantity}</output>
          <button type="button" onClick={()=>updateQuantity(v.skuCode,1)} disabled={unavailable||(v.stock!=null&&quantity>=v.stock)} aria-label={"Add one "+v.title}>+</button>
         </div>
        </div>;
       })}
      </div>
      {selectedRows.length>0&&<div className="sc-sku-summary"><div><strong>{totalUnits} selected</strong><span>{minOrder==null?"Minimum order not recorded":totalUnits<minOrder?"Seller minimum: "+minOrder+" units":"Seller minimum met"}</span></div><div><strong>{hasUnknownPrice?"Price on request":dualPrice(subtotal)}</strong><span>Product subtotal</span></div></div>}
    </div>:<>
      <Selector label="COLOUR" value={colour} items={colours} set={value=>{setColour(value);setCartMessage("");}}/>
      <Selector label="SIZE" value={size} items={sizes} set={value=>{setSize(value);setCartMessage("");}}/>
      <Selector label="STYLE" value={style} items={styles} set={value=>{setStyle(value);setCartMessage("");}}/>
      <div className="hc-simple-quantity"><span>Quantity</span><div className="sc-sku-qty"><button type="button" onClick={()=>setSingleQuantity(Math.max(1,singleQuantity-1))} disabled={singleQuantity<=1}>−</button><output>{singleQuantity}</output><button type="button" onClick={()=>setSingleQuantity(Math.min(999,singleQuantity+1))}>+</button></div></div>
    </>}
    <div className="hc-buy-actions">
     <button type="button" className="hc-add-cart-button" onClick={()=>handleCart(false)} disabled={outOfStock||!listing||!hydrated||account.status==="checking"}>Add to planning cart</button>
     {ownerDirectBuy&&!browseOnly&&marketplace&&<button type="button" className="hc-buy-now-button" disabled={outOfStock||stockConflict||!marketplace} onClick={()=>void handleCart(true)}>Buy now (owner test)</button>}
    </div>
    {ownerDirectBuy&&marketplace&&<p className="hc-checkout-note" style={{fontWeight:700,color:"#31633e"}}>Owner Premium active. Test checkout only; no real charge.</p>}
    {cartMessage&&<p className="hc-cart-feedback" role="status">{cartMessage} {cartMessage.includes("Added")&&<Link href="/cart">View cart <ArrowIcon direction="right"/></Link>}</p>}
    <p className="hc-checkout-note">{browseOnly?"Add to your cart to plan your order. Supplier options, stock and prices require confirmation before checkout.":ownerDirectBuy?"Owner test checkout · real purchases are disabled.":account.status==="authenticated"?"Add products to your cart to plan your order. Checkout is not yet available to the public.":"Create a free account to plan your order. Checkout is not yet available to the public."}</p>
    <div className="hc-editorial-accordions" aria-label="Sourcing information">
      <details><summary>Pricing &amp; delivery</summary>
       {stockConflict&&<p>Saved supplier listing status and variant stock disagree. Availability must be confirmed before purchasing. You can still plan items in your cart.</p>}
       <p>Prices are supplier references, not live checkout quotes. Delivery, taxes, duties and service fees are separate. Purchasing and fulfilment are currently limited to the owner pilot.</p>
       {source?.snapshotSavedAt&&<p>Supplier details recorded {new Date(source.snapshotSavedAt).toLocaleDateString("en-GB")}. Prices and availability may change.</p>}
       {source?.chinaDomesticFreight!=null&&<p>Recorded shipping within China: {dualPrice(source.chinaDomesticFreight)}</p>}
       {source&&cataloguePrice!=="Price to be confirmed"&&<p>Original catalogue reference: {cataloguePrice}</p>}
       {!source&&recordedVariantPriceCNY!=null&&<p>Recorded option price: {dualPrice(recordedVariantPriceCNY)} (historical reference).</p>}
      </details>
    </div>
    <a className="hc-product-details-anchor" href="#product-details">Product information <ArrowIcon direction="down"/></a>
   </aside>
  </section>
  <section id="product-details" className="hc-product-detail-panel">
   <div className="hc-product-detail-title"><p className="eyebrow">ABOUT THIS PRODUCT</p><h2>Product details</h2><p>Product information and images supplied by the marketplace seller, where available.</p></div>
   <div className="hc-product-detail-grid">
    <div className="hc-seller-description">
     {descriptionOriginalLanguage?<>
      <h3>Product overview</h3>
      <p className="hc-description-text">{sellerOverview||"This product has supplier-listed specifications, but no English description was supplied."}</p>
      <p style={{fontSize:12,color:"#6c7268"}}>Overview based on marketplace specifications, not a translation or independent verification.</p>
      <details style={{marginTop:16}}>
       <summary style={{cursor:"pointer",fontWeight:700}}>Read original Chinese seller description</summary>
       <p className="hc-description-text" lang="zh" style={{marginTop:12}}>{description}</p>
      </details>
     </>:<>
      <h3>Seller description</h3>
      {description?<><p className="hc-description-text">{showFullDescription?description:description.slice(0,700)}</p>{description.length>700&&<button type="button" className="hc-show-description" onClick={()=>setShowFullDescription(v=>!v)}>{showFullDescription?"Show less":"Read full description"} <ArrowIcon direction="down"/></button>}</>:
       <p className="hc-description-empty">The seller has not provided additional written details for this listing.{marketplace&&<> <a href={marketplace} target="_blank" rel="noopener noreferrer" data-cro-event="marketplace_click">See the original listing <ArrowIcon/></a></>}</p>}
     </>}
     {detailImages.length>0&&<div className="hc-detail-photos"><h3>Seller's detailed photos</h3>{detailImages.slice(0,showAllDetailPhotos?detailImages.length:4).map((src,index)=><img key={src} src={src} alt={"Seller product detail "+(index+1)} loading="lazy" referrerPolicy="no-referrer"/>) }{detailImages.length>4&&<button className="hc-show-description" type="button" onClick={()=>setShowAllDetailPhotos(v=>!v)}>{showAllDetailPhotos?"Show fewer photos":"View all "+detailImages.length+" detail photos"} <ArrowIcon direction="down"/></button>}</div>}
    </div>
    <aside className="hc-product-specs">
     <h3>Specifications</h3>
     <dl>
      {sellerName&&<><dt>Seller</dt><dd>{sellerName}</dd></>}
      <dt>Marketplace</dt><dd>{marketplace?new URL(marketplace).hostname.replace(/^www\./,""):"Original link not confirmed"}</dd>
      
      {source?.moq!=null&&<><dt>Minimum order</dt><dd>{source.moq} units</dd></>}
      {(source?.variants.length||product.variantCount||0)>0&&<><dt>Seller options recorded</dt><dd>{source?.variants.length||product.variantCount} variants</dd></>}
      {product.originalTitle&&<><dt>Original listing title</dt><dd>{product.originalTitle}</dd></>}
      {product.weight&&<><dt>Weight</dt><dd>{product.weight}</dd></>}
      {product.dimensions&&<><dt>Dimensions</dt><dd>{product.dimensions}</dd></>}
      {detailAttributes.map(attr=><div className="hc-spec-pair" key={attr.name}><dt>{attr.name}</dt><dd>{attr.value}</dd></div>)}
     </dl>
     {marketplace&&<a className="hc-detail-source-button" href={marketplace} target="_blank" rel="noopener noreferrer" data-cro-event="marketplace_click">View original product <ExternalArrowIcon/></a>}
     <small>Supplier-listed information; quality, authenticity and availability are not independently verified.</small>
    </aside>
   </div>
  </section>
  <div className="mobile-buy"><span><b>{priceLabel}</b><small>Delivery calculated separately</small></span>{marketplace?<a href={marketplace} target="_blank" rel="noopener noreferrer" data-cro-event="marketplace_click">Original listing <ArrowIcon direction="right"/></a>:<Link href={customProductPath?"/shop-for-yourself":"/search"}>Browse products</Link>}</div>
 </>;
}
function Selector({label,value,items,set}:{label:string;value?:string;items:string[];set:(v:string)=>void}){
 if(!items.length)return null;
 return <fieldset className="selector"><legend>{label}<b>{value}</b></legend><div>{items.map(item=><button type="button" key={item} className={item===value?"selected":""} onClick={()=>set(item)}>{item}</button>)}</div></fieldset>;
}
