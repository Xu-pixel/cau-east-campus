// Only one radius and non-negative sizes are used by campus artwork.
// Append a subpath, preserving the caller's fill, stroke and clip operations.
export function roundedBox(g,x,y,w,h,r){
 if(typeof g.roundRect==='function')return g.roundRect(x,y,w,h,r);
 const a=Math.min(r,w/2,h/2);
 g.moveTo(x+a,y);
 g.arcTo(x+w,y,x+w,y+h,a);
 g.arcTo(x+w,y+h,x,y+h,a);
 g.arcTo(x,y+h,x,y,a);
 g.arcTo(x,y,x+w,y,a);
 g.closePath()
}
