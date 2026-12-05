import type {ReactNode} from "react";
export default function HomeFeaturedRail({children}:{children:ReactNode}){
 return <div className="hc-home-showcase">
  <div className="hm-featured-grid hc-premium-featured-grid hc-home-showcase-rail">{children}</div>
 </div>;
}
