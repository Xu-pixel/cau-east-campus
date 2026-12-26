// Metric scene helpers. Convert each edge independently across the survey grid.
import {DX,DZ} from './survey.mjs';

export function siteTools(api,plan,area='南区'){
 const P=([x,y,z])=>[DX(x),y,DZ(z)];
 const ext=(x,z,w,d)=>{
  const l=DX(x-w/2),r=DX(x+w/2),n=DZ(z-d/2),s=DZ(z+d/2);
  return [(l+r)/2,(n+s)/2,r-l,s-n]
 };
 function box(c,k,x,y,z,w,h,d){
  const [u,v,a,b]=ext(x,z,w,d);api.box(c,k,u,y,v,a,h,b)
 }
 function flat(c,k,x,y,z,w,d){
  const [u,v,a,b]=ext(x,z,w,d);api.flat(c,k,u,y,v,a,b)
 }
 const quad=(c,k,a,b,d,e)=>api.face(c,k,P(a),P(b),P(d),e?P(e):null);
 const rod=(c,k,a,b,r,s=r,n=6,cap=false)=>api.tube(c,k,P(a),P(b),r,s,n,cap);
 // Round objects need metric rings. A local cylinder becomes very narrow
 // at x=107.77, right at the change in the survey scale by the bell.
 function post(c,k,x,y,z,r,h,n=9,s=r){
  const point=(i,t,d)=>[x+Math.cos(i*2*Math.PI/n)*d,t,z+Math.sin(i*2*Math.PI/n)*d];
  for(let i=0;i<n;i++){
   const a=point(i,y,r),b=point(i+1,y,r),f=point(i,y+h,s),g=point(i+1,y+h,s);
   quad(c,k,b,a,f,g);
   api.face(c,k,P([x,y,z]),P(a),P(b));
   api.face(c,k,P([x,y+h,z]),P(g),P(f))
  }
 }
 const block=(x,z,w,d,ao=0)=>api.block(...ext(x,z,w,d),ao);
 const pad=(l,n,r,s)=>plan.pads.push([DX(l),DZ(n),DX(r),DZ(s),'pave']);
 const glow=(x,z,w,d,v)=>api.halo(...ext(x,z,w,d),v,true);
 const fixture=(x,y,z,power,arm=0)=>api.info.push([DX(x),y,DZ(z),power,arm]);
 function sign(label,x,y,z,w,h,dir='n',color='#f9edcf',style=''){
  const width=dir==='e'||dir==='w'?DZ(z+w/2)-DZ(z-w/2):DX(x+w/2)-DX(x-w/2);
  api.sign(label,DX(x),y,DZ(z),width,h,dir,color,style)
 }
 function tree(x,z,h,r,kind=0){
  api.tree(DX(x),DZ(z),h,r,kind);
  block(x,z,.39,.39,.57)
 }
 const group=(s,shadow=true)=>api.group('25 校园/'+area+' · '+s,shadow);
 return {box,flat,quad,rod,post,block,pad,glow,fixture,sign,tree,group,K:api.K}
}
