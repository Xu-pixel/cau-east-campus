// Reserve the current location, destination, path, scale and north arrow
// before trying text positions. Coordinates are in backing-store pixels.
const {abs,min,max}=Math;
const between=(x,l,r)=>max(l,min(r,x));
export const scaleDistance=width=>width>500?100:width>225?50:20;
export function crosses(x,y,w,h,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],u=x-(a[0]+b[0])/2,v=y-(a[1]+b[1])/2;
 return abs(u)<=w+abs(dx)*.5&&abs(v)<=h+abs(dy)*.5&&abs(u*dy-v*dx)<=w*abs(dy)+h*abs(dx)
}
export function arrangeMap({W,H,scale,pins,project,route,player,destination,forecourts,measure,roadNames=[]}){
 const bar=max(180,38+scale*scaleDistance(W/scale));
 const spots=[],reserved=[[W-48,65,93,131],[bar/2,H-41,bar,82],[...player,52,52],...roadNames];
 if(route.length)reserved.push([...route.at(-1),30,30]);
 const rank=pin=>pin[0]===destination?-4:forecourts.has(pin[0])?-2:pin[5];
 const list=pins.slice().sort((a,b)=>rank(a)-rank(b));
 for(const pin of list){
  const level=pin[5],target=pin[0]===destination;
  if(!target&&(level===2&&scale<3.49||level===1&&scale<1.32))continue;
  const [x,y]=project(pin[1],pin[2]);
  if(x<0||x>W||y<0||y>H)continue;
  const h=level<=0?45:40,w=measure(pin)+22;
  const a=w/2+10,b=h/2+10;
  const candidates=[[0,0],[0,-b],[0,b],[-a,0],[a,0],[0,-b-24],[0,b+24],
    [-a,-b],[a,-b],[-a,b],[a,b],[-a-21,0],[a+21,0]];
  // A pin just below the bar can slip into the remaining room above or
  // beside it. Bound the leader length to keep the label near its feature.
  const right=bar+w/2+6,above=H-82-h/2-6;
  if(x<right&&y>above){
   if(y-above<=2*h)candidates.push([0,above-y]);
   if(right-x<=w)candidates.push([right-x,0])
  }
  if(target||level<=0)candidates.push([-a-21,-b-16],[a+21,-b-16],[-a-21,b+16],[a+21,b+16]);
  let fallback,chosen;
  for(const [dx,dy] of candidates){
   const u=between(x+dx,w*.5+4,W-w*.5-4),v=between(y+dy,h*.5+4,H-h*.5-4);
   if(reserved.some(([i,j,r,s])=>abs(i-u)<(w+r)/2+4&&abs(j-v)<(h+s)/2+4))continue;
   if(route.some((to,k)=>crosses(u,v,w*.5+8,h*.5+8,k?route[k-1]:player,to))){
    if(target&&!fallback)fallback=[u,v];
    continue
   }
   chosen=[u,v];break
  }
  if(!chosen&&!fallback)continue;
  const [u,v]=chosen||fallback;
  const item=[u,v,w,h,pin];
  spots.push(item);reserved.push(item)
 }
 return spots
}
