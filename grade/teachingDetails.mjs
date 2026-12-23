// Common parts of the two brick teaching buildings. Coordinates in site metres.
// Block outlines, ledges, masonry patterns and doorways are building-specific.
import {DX,DZ} from './survey.mjs';
import {lamp} from './lanes.mjs';

const bronze=0x493f34,dark=0x302d29,ink=0x454c4e,grey=0x948f83;
const both=[-1,1];

// The star is a shallow, folded metal relief. Alternating facets catch the sun.
export function star({K,quad},x,y,z,r){
 const p=Array.from({length:10},(_,i)=>{
  const a=Math.PI*(.5+i/5),t=i%2?r*.403:r;
  return [x+Math.cos(a)*t,y+Math.sin(a)*t,z+(i%2?.024:.086)]
 });
 for(let i=0;i<10;i++){
  const a=p[i],b=p[(i+1)%10];
  quad(i%2?0xc1241c:0xe23b25,K.plain,[x,y,z+.189],a,b);
  quad(0x812821,K.metal,b,a,[a[0],a[1],z-.023],[b[0],b[1],z-.023])
 }
}

export function plane(s,c,k,x,y,z,w,h){
 const l=x-w/2,r=x+w/2;
 s.quad(c,k,[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z])
}

export function windowBay(s,x,y,z,w,h,seed){
 const {K,box}=s;
 // Windows sit back from the pilasters. Use flat glazing and just the visible
 // sash edges, so the tall repeated bays do not become rows of full boxes.
 const tint=[0x3d5153,0x465758,0x45575a,0x465554,0x526769,0x38474a][seed%6];
 box(bronze,K.frame,x,y-.038,z+.026,w+.099,h+.112,.115);
 plane(s,seed%11===5?0x92a69f:tint,seed%11===5?K.lit:K.window,x,y,z+.091,w,h);
 const offset=seed%3===1?.206:.165;
 for(const d of [-1,1]){
  const x1=x+d*w*offset;
  plane(s,dark,K.frame,x1,y,z+.108,.045,h);
  plane(s,bronze,K.frame,x+d*w*.331,y+h*(seed%4===1?.425:.611),z+.112,w*.342,.046)
 }
 if(h>3)plane(s,bronze,K.frame,x,y+h*.392,z+.119,w,.078);
 box(0x88755d,K.stone,x,y-.074,z+.091,w+.17,.079,.207)
}

export function cooler(s,x,y,z,pair=false){
 const {K,box}=s,h=pair?1.25:.632;
 if(pair)y-=.589;
 box(0x766b5e,K.metal,x,y-.037,z+.189,.829,.081,.481);
 box(0xd9d3c4,K.metal,x,y,z+.238,.913,h,.421);
 // The shared fan atlas keeps the grille legible once its bars are subpixel.
 for(let i=0;i<(pair?2:1);i++)
  plane(s,0xbab8b0,K.fan,x,y+.022+i*.614,z+.454,.881,.59)
}

// Low evergreen shoots above the stone rim. The spiral and paired leaves use
// a local phase, so the avenue and the rest of the campus keep their seeds.
export function shrubs({quad,rod,K},x,z,phase){
 const colors=[0x526039,0x738040,0x64703c,0x939053,0x516640];
 for(let i=0;i<48;i++){
  const a=i*2.39996+phase,r=Math.sqrt((i+.5)/48),h=.193+.32*(1-r*r)+.106*Math.sin(6.3*a);
  const p=t=>[x+Math.cos(a)*r*(.47+.262*t),.693+h*t,z+Math.sin(a)*r*(.47+.262*t)];
  rod(0x785637,K.wood,p(0),p(1),.013,.005,4);
  for(let j=0;j<9;j++){
   const q=p(.153+.105*j),b=a+j*2.39,c=Math.cos(b),d=Math.sin(b);
   const point=(u,v,y)=>[q[0]+c*u-d*v,q[1]+y,q[2]+d*u+c*v];
   const v=.027+.011*Math.sin(a-j),t=.052+.033*Math.cos(3*b);
   quad(colors[(i*3+j)%5],K.plain,q,point(.061,v,.058),point(.136,0,t),point(.072,-v,.033))
  }
 }
}

export function wheelRack(s,x,z,count){
 const {box,rod,K,block}=s,len=count*.604;
 for(const d of both)box(ink,K.metal,x,.039,z+d*.19,len+.132,.056,.055);
 for(let i=0;i<count;i++){
  const u=x+(i-(count-1)*.5)*.604;
  for(const d of both){
   rod(0x989f9d,K.metal,[u+d*.088,.07,z-.19],[u+d*.088,.397,z+.045],.022,.022,5);
   rod(0x899190,K.metal,[u+d*.088,.397,z+.045],[u+d*.088,.07,z+.19],.021,.021,5)
  }
  box(0xa5aaa9,K.metal,u,.377,z+.041,.202,.038,.051)
 }
 block(x,z,len+.07,.47,.198)
}

export function pit(s,x,z,y){
 const {box,flat,K}=s;
 flat(0x5a5143,K.plain,x,y+.012,z,1.22,1.27);
 for(const d of both){
  box(grey,K.stone,x,y,z+d*.641,1.346,.042,.078);
  box(grey,K.stone,x+d*.633,y,z,.072,.042,1.211)
 }
}

export function bannerLamp(s,api,x,z,west=false){
 const {box,sign,K}=s;
 const X=(u,v)=>west?x-v:x+u,Z=(u,v)=>west?z+u:z+v;
 const rail=(c,k,u,y,v,w,h,d)=>box(c,k,X(u,v),y,Z(u,v),west?d:w,h,west?w:d);
 lamp(s,x,z,west?-1.362:0,west?0:1.362,6.15);
 api.info.push([DX(X(0,1.36)),6.124,DZ(Z(0,1.36)),1.045]);
 for(const y of [2.675,4.965])rail(0xa5a7a4,K.metal,0,y,0,1.638,.043,.061);
 for(const b of both){
  const a=b*.422;
  rail(0xa8362f,K.fabric,a,2.709,0,.654,2.24,.034);
  rail(0xdb9d72,K.plain,a,2.866,.023,.646,.043,.012);
  rail(0xe5b484,K.plain,a,4.713,.024,.643,.027,.012);
  for(const [i,ch] of [...(b===1?'育天下之英才':'解民生之多艰')].entries())
   sign(ch,X(a,.043),4.43-i*.258,Z(a,.043),.211,.214,west?'w':'s','#f8e6cb','serif')
 }
}
