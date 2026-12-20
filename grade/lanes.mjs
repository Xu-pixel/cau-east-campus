// Metric details shared by the ICB frontage and both approaches to the gym.
import {DX,DZ} from './survey.mjs';

export function lamp(s,x,z,dx,dz,h=6.7){
 const {K,box,post,block,rod,glow}=s;
 const dark=h<5,frame=dark?0x394650:0xa7aba6;
 post(0x51585b,K.metal,x,-.135,z,.151,.651,10,.127);
 post(frame,K.metal,x,.498,z,.099,h-.48,9,.061);
 rod(frame,K.metal,[x,h-.42,z],[x+dx*.61,h,z+dz*.61],.049);
 rod(frame,K.metal,[x,h,z],[x+dx,h+.018,z+dz],.048);
 box(0x51585a,K.metal,x+dx,h,z+dz,dx?.794:.267,.156,dz?.794:.267);
 box(0xfaf3e5,K.light,x+dx,h-.032,z+dz,dx?.682:.244,.059,dz?.682:.244);
 block(x,z,.271,.271,.27);glow(x+dx,z+dz,h*1.07,h*1.15,.647)
}

export function stripe(s,a,b,c,d,w,y,color=0xeee7d5){
 const scale=w*.5/Math.hypot(c-a,d-b),u=(d-b)*scale,v=(a-c)*scale;
 s.quad(color,s.K.plain,[a-u,y,b-v],[c-u,y,d-v],[c+u,y,d+v],[a+u,y,b+v])
}

export function parking(s,api,x,z,count,dir,gap=2.83,y=.02,holes=[]){
 const {flat,K}=s;
 const paint=[0xe9e6df,0x373b42,0x9b9fa3,0xe1e0da,0x24313b,0x715352,0xebeae4,0x536574];
 const side=dir%2===0;
 for(let j=0;j<=count;j++){
  const a=x+(side?0:j*gap),b=z+(side?j*gap:0);
  flat(0xe7e2d2,K.plain,a,y+.008,b,side?5.43:.065,side?.065:5.43);
  if(j===count||holes.includes(j))continue;
  const off=.12*Math.cos(4.81*j);
  const body=paint[(j*7+Math.floor(Math.abs(x+z)))%paint.length];
  api.sedan(DX(a+(side?off:gap/2)),DZ(b+(side?gap/2:off)),y,j%7===3?(dir+2)%4:dir,body,false,0,.021*Math.sin(j*7.26))
 }
}

export function roadHump(s,x,z,width,y){
 const {box,K}=s,n=Math.round(width/.321),w=width/n;
 for(let j=0;j<n;j++){
  const t=x-width/2+w*(j+.5);
  box(j%2?0xe0b249:0x383937,K.frame,t,y-.021,z,w-.012,.051,.39);
  box(j%2?0xf7c23e:0x403d35,K.frame,t,y+.026,z,w-.009,.026,.246)
 }
}
