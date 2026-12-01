// Display-only links from the approved personal catalogue import. Never use
// these identifiers for provider lookups or checkout. Planning carts may
// retain the original URL without a purchasable SKU.
export function personalDisplayLink(value:unknown):string|null {
 if(typeof value!=="string"||!/^https:\/\/item\.taobao\.com\/item\.htm\?id=0000[A-Za-z0-9_-]{40,100}$/.test(value))return null;
 return value;
}
