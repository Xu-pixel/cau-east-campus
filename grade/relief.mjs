import {apronRise} from './streetProfile.mjs';
// Relative to the stone threshold on the library square, in metres.
// No contour survey was supplied. The break points below are editable
// design estimates, interpolated into contiguous triangular grade planes.
// Courtyard, playing field, library and teaching pads remain level.
const ax=[-566,-476,-375,-300,-230,-217,-65,-61,-49,-45,55,66,75,77,172,205,260,377];
const az=[-779,-681,-573,-485,-410,-350,-311,-280,-241,-199,-158,-142,-125,-85,-54,-46,-28,-4,19,41,50,55,66,75,113,170,219,241,251,262,311,336,374,425,480];
// For each strip use an elevation at the main avenue, and optional crests
// and sags at the two north-south campus streets.
const datum=[3.87,3.05,3.39,2.51,1.77,2.26,1.74,1.63,1.25,.83,.58,.12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-.12,-.58,-.98,-.76,-1.42,-1.58];
const west=[0,0,0,0,0,0,0,.05,.14,.09,.13,.27,.37,.16,.02,.03,.1,.17,.24,.18,.13,.11,.06,0,-.21,.16,.28,.17,.02,0,.03,0,.05,0,.04];
const east=[0,0,0,0,0,0,0,0,.07,.16,.1,.13,.19,-.06,.06,.12,.22,.30,.23,.11,.03,-.014,-.05,0,0,0,0,0,0,0,0,0,0,0,0];
const table=az.map((z,j)=>ax.map((x,i)=>{
 const h=datum[j];
 if(x<=-230)return h+[1.72,1.36,.83,1.07,.56][i]+.14*Math.sin(z*.016+i*.93);
 if(x<=-61)return (z>=-142&&z<=113?.22:h+.22)+(x===-217?.075:0);
 if(x===-49)return h+west[j];
 if(x<=55)return h;
 if(x===66)return h+east[j];
 if(x<=172&&z>=-46&&z<=41)return .34;
 if(x<=172&&z>=-85&&z< -46)return z===-54?.29:.09;
 if(x<=172&&z>41&&z<75)return z===50?.22:z===55?.16:z===66?.062:0;
 if(x<=205&&z>=75&&z<=251)return 0;
 if(x<=205&&z>=262&&z<=336)return -.53;
 if(x<=172&&z>=-142&&z<75)return h+.11;
 if(x<=172)return h-.08;
 return h-(x===205?.31:x===260?.62:.93)+.16*Math.cos(z*.02+i)
}));
function interval(x,a){
 let lo=0,hi=a.length-1;
 while(hi-lo>1){const k=(lo+hi)>>1;if(a[k]>x)hi=k;else lo=k}
 return lo
}
function clip(v){return Math.max(0,Math.min(1,v))}
export function altitude(x,z){
 const i=interval(x,ax),j=interval(z,az),a=table[j],b=table[j+1];
 const u=clip((x-ax[i])/(ax[i+1]-ax[i])),v=clip((z-az[j])/(az[j+1]-az[j]));
 return apronRise(x,z)+(u+v<=1?a[i]+u*(a[i+1]-a[i])+v*(b[i]-a[i]):
 b[i+1]+(1-u)*(b[i]-b[i+1])+(1-v)*(a[i+1]-b[i+1]))
}
export function planeGrid(){return {ax,az,table}}
export function sampleKey(p,k,n,kind){
 let r=''+kind;
 for(let i=k;i<k+n*3;i+=3)r+=':'+Math.round(p[i]*1000)+','+Math.round(p[i+2]*1000);
 return r+':'+Math.round(p[k+1]*1000)
}
export function lowPad(p,k,n,kind){
 const y=p[k+1];
 if(y>.081||y<-.255||!(kind===4||kind===1||kind===0||kind===5||kind===8||kind===14||kind===23||kind===29||kind===42))return false;
 let far=0;
 for(let i=k+3;i<k+3*n;i+=3){
  if(Math.abs(p[i+1]-y)>.0001)return false;
  far=Math.max(far,Math.abs(p[i]-p[k]),Math.abs(p[i+2]-p[k+2]))
 }
 return far>=.34
}
