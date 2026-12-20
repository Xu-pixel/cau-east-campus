import {stoneFigure} from './statue.mjs';
// BLD-01 · 马锦明大楼. Measured in site metres from the south facade,
// with +x towards the east and +z out into the square. The frontage is
// estimated from the night view. End walls follow the existing survey.
import {SX,SZ,DX,DZ} from './survey.mjs';

const axis=SX(-216),front=SZ(341),monument=16.25;
export function mainHall(api){
 const {K}=api;
 const X=x=>DX(axis+x),Z=z=>DZ(front+z);
 const pt=([x,y,z])=>[X(x),y,Z(z)];
 function span(x,z,w,d){
  const l=X(x-w/2),r=X(x+w/2),n=Z(z-d/2),s=Z(z+d/2);
  return [(l+r)/2,(s+n)/2,r-l,s-n]
 }
 function box(c,k,x,y,z,w,h,d){
  const [u,v,a,b]=span(x,z,w,d);
  api.box(c,k,u,y,v,a,h,b)
 }
 function face(c,k,a,b,d,e){api.face(c,k,pt(a),pt(b),pt(d),e?pt(e):null)}
 const block=(x,z,w,d)=>api.block(...span(x,z,w,d),0);
 const part=(name,z=0)=>api.group('25 校园/单栋 · 主楼'+name+'@'+axis+','+(front+z));
 const m={K,box,block,part,face,api,pt};
 part('两翼');
 facade(m);
 portico(m);
 part('前广场',monument);
 lawn(m);
 part('前雕塑',monument);
 sculpture(m);
 // The parking edge visible to the left of the entrance.
 api.group('25 校园/主楼西侧泊位');
 for(const [x,c] of [[-14.15,0xbcc3cb],[-17.41,0x3e4144],[-20.2,0x303944]]){
  api.sedan(X(x),Z(12.64),.017,1,c,false,0,.025)
 }
}
const cream=0xd8cbb7,edge=0xede2cc,ochre=0xac967d,brown=0x7f705e,bronze=0x443a31;
function facade({K,box,block,part}){
 const {stone,metal,frame,lit,glass,glow,plaster}=K;
 const left=SX(-258)-axis,right=SX(-168)-axis,back=SZ(318)-front;
 const height=15.96;
 // A reveal, a dark sash and a transom. Keep the less visible elevations light.
 function bay(x,y,z,w,h,on,near=false){
  box(0x463e37,frame,x,y,z+.05,w+.17,h+.17,.14);
  box(on?0x91abba:0x4c6876,on?lit:glass,x,y+.06,z+.132,w,h-.04,.033);
  box(bronze,metal,x,y+.05,z+.173,.065,h,.07);
  box(bronze,metal,x,y+h*.71,z+.175,w,.075,.068);
  box(cream,stone,x,y-.102,z+.134,w+.29,.113,.33);
  if(near){
   box(0x423e3b,metal,x-.16*w,y+.06,z+.17,.046,h-.03,.05);
   box(0x423e3b,metal,x+.24*w,y+.06,z+.17,.044,h-.03,.05)
  }
 }
 function mass(l,r,n,f,h,paint){
  const x=(l+r)/2,w=r-l,z=(n+f)/2,d=f-n;
  box(paint,plaster,x,-1.11,z,w,h+1.11,d);
  box(brown,stone,x,-.67,z,w+.12,1.36,d+.13);
  box(ochre,stone,x,h-.53,z,w+.5,.32,d+.5);
  box(edge,stone,x,h-.22,z,w+1,.21,d+1);
  box(0x6c6460,frame,x,h-.02,z,w+.21,.14,d+.17);
  for(const s of [-1,1]){
   box(cream,stone,x,h+.03,z+s*(d*.5-.085),w,.46,.19);
   box(0xb7ab96,stone,x+s*(w*.5-.085),h+.03,z,.18,.45,d)
  }
 }
 mass(left-.14,right+.14,back,0,height,0xb6a990);
 // Darker flanks and pale piers contrast with the raised centre storey.
 for(const side of [-1,1]){
  const stop=side<0?-left:right, count=side<0?13:10,bw=(stop-8.25)/count;
  const at=i=>side*(8.25+bw*i);
  for(let i=0;i<count;i++){
   const x=at(i+.5);
   box(i%3===0?0xaa9a85:0xb1a18a,stone,x,.66,.043,bw-.05,14.7,.089);
   box(0xc8baa2,stone,at(i),.49,.146,.34,14.93,.31);
   box(ochre,stone,at(i),.39,.16,.61,1.1,.43);
   box(0xa99373,stone,at(i),15.12,.22,.54,.31,.45);
   for(let j=0;j<4;j++){
    const y=1.18+j*3.77;
    bay(x,y,.095,1.61,2.21,(i*13+j*7+side*2+19)%11<2);
    if((i+3*j+5*side+13)%5===1){
     box(0xd6cec0,frame,x+.34,y-.71,.4,.86,.54,.39);
     box(0x787a75,K.ac,x+.31,y-.67,.61,.65,.44,.042)
    }
   }
   box(0xffe6ab,glow,at(i),.5,.446,.23,.083,.16)
  }
  box(0xf9dfaa,glow,at(count/2),15.73,.514,stop-8.24,.082,.095);
  const outer=SX(side<0?-272:-154)-axis,inset=side*stop;
  const x=(outer+inset)/2,w=Math.abs(outer-inset);
  const n=SZ(311)-front,f=SZ(347)-front;
  mass(Math.min(outer,inset),Math.max(outer,inset),n,f,height+.16,0xbdb097);
  const endCount=side<0?4:3;
  for(let i=0;i<endCount;i++){
   const u=x+w*((i+.5)/endCount-.5);
   for(let j=0;j<4;j++)bay(u,1.12+j*3.8,f,1.56,2.16,(i+j*3+7+side)%7===2)
  }
  box(0xffe6c0,glow,x,15.9,f+.51,w+.88,.082,.1);
  for(let s of [-1,1]){
   const u=x+s*(w/2+.061);
   box(edge,stone,u,15.87,(n+f)/2,.8,.18,f-n+.8);
   for(let i=0;i<11;i++){
    const z=n+(i+.5)*(f-n)/11;
    if(s!==side&&z>=back-.9&&z<.91)continue;
    for(let j=0;j<4;j++){
     const y=1.1+j*3.8;
     box(0x433930,frame,u,y,z,.15,2.3,1.87);
     box(0x506b7a,(i+j*2)%8===2?lit:glass,u+.095*s,y+.075,z,.05,2.15,1.71);
     box(cream,stone,u,y-.09,z,.37,.135,2.03)
    }
   }
  }
 }
 for(const [l,r,n] of [[left,right,back],[SX(-272)-axis,left,SZ(311)-front],[right,SX(-154)-axis,SZ(311)-front]]){
  const count=Math.round((r-l)/3.2);
  for(let i=0;i<count;i++){
   const x=l+(r-l)*(i+.5)/count;
   for(let j=0;j<4;j++){
    const y=1.09+j*3.76;
    box(bronze,frame,x,y,n-.056,1.91,2.32,.15);
    box(0x46616c,(i+3*j)%9===4?lit:glass,x,y+.08,n-.147,1.74,2.15,.048);
    box(cream,stone,x,y-.12,n-.15,2.15,.136,.33)
   }
  }
 }
 part('中厅');
 mass(-8.25,8.25,-12.2,1.15,20.1,cream);
 block(0,.58,16.51,1.21);
 for(let i=-2;i<=2;i++){
  const x=3.17*i;
  for(let j=Math.abs(i)===2?0:2;j<5;j++){
   const y=1.56+j*3.76;
   bay(x,y,1.15,Math.abs(i)===2?1.68:1.98,2.04,(j*5+i*7+19)%9<2,true)
  }
 }
 // Upper three-bay loggia, projecting cornice and stepped roof cap.
 for(let i of [-1,1]){
  box(0xccbda3,stone,i*7.86,.56,1.22,.63,19,.28);
  box(cream,stone,i*4.91,15.7,1.32,.33,4.0,.39);
  box(0xffedba,glow,i*6.74,19.85,1.68,3.39,.074,.095)
 }
 for(let [y,w,h,z,d,c] of [[15.48,10.65,.27,1.5,1.09,ochre],[15.75,10.78,.19,1.56,1.18,edge],[15.94,10.34,.57,1.84,.27,cream],[16.48,10.58,.132,1.84,.38,edge],[19.8,10.26,1.01,1.36,.57,cream],[20.78,10.67,.19,1.44,.84,edge],[20.12,7.75,.37,1.69,.15,ochre]]){
  box(c,stone,0,y,z,w,h,d)
 }
 for(let i=-1;i<=1;i++)box(edge,stone,i*3.12,16.0,1.995,2.65,.39,.081);
 box(0xffe2ad,glow,0,15.72,2.136,10.4,.084,.07);
 box(0xffe7ab,glow,0,19.9,1.69,9.97,.084,.07)
}
function portico({K,box,block,api}){
 const {frame,glass,lit,stone,metal,glow}=K;
 // A two-storey recess behind four free-standing piers.
 box(0x736452,stone,0,.42,1.29,11.85,7.4,.21);
 for(let i=-1;i<=1;i++){
  const x=i*3.23;
  box(0x302a24,frame,x,.51,1.46,2.85,3.44,.21);
  for(const s of [-1,1]){
   box(0x90adbb,lit,x+.67*s,.62,1.58,1.246,2.63,.079);
   box(0x655c4b,metal,x+.15*s,1.38,1.66,.042,.77,.044)
  }
  box(0x664d3d,metal,x,3.27,1.61,2.7,.082,.08);
  box(0x738e9e,glass,x,3.36,1.59,2.68,.43,.07);
  box(0x50412e,frame,x,4.61,1.47,2.24,2.14,.26);
  box(0x637c87,i?glass:lit,x,4.71,1.635,2.02,1.93,.075);
  box(bronze,metal,x,4.7,1.69,.081,1.93,.065);
  box(edge,stone,x,4.48,1.68,2.55,.16,.49)
 }
 box(ochre,stone,0,3.96,1.62,12.1,.28,.47);
 for(let i of [-2.5,-1.5,-.5,.5,1.5,2.5]){
  const x=3.06*i;
  box(0xbaa78b,stone,x,.46,3.19,.78,7.22,.86);
  box(cream,stone,x,.56,3.64,.62,6.84,.11);
  box(brown,stone,x,.4,3.19,.93,.46,1.01);
  box(edge,stone,x,7.33,3.19,1.04,.33,1.12);
  box(0xffe4b0,glow,x,7.28,3.733,.39,.08,.09);
  block(x,3.18,.82,.94)
 }
 box(cream,stone,0,7.61,2.63,16.68,1.37,3.31);
 box(0x453d34,frame,0,8.97,2.67,17.23,.82,3.63);
 box(edge,stone,0,7.54,2.7,16.95,.12,3.44);
 box(0xffe5ac,glow,0,7.66,4.304,15.94,.052,.055);
 const letters=[...'馬錦明大樓'];
 letters.forEach((c,i)=>{
  const x=axis+1.88*(i-2);
  api.sign(c,DX(x),8.28,DZ(front+4.31),DX(x+.494)-DX(x-.494),.93,'s','#32271d','serif')
 });
 box(0xb5ab9d,stone,0,-.4,2.57,16.58,.95,2.87);
 for(let i=0;i<5;i++){
  const z=4.14+i*.32;
  box(0xa89b87,stone,0,-.33,z,16.75+i*.13,.83-.097*i,.341)
 }
 block(0,2.45,16.54,2.66)
}


// Local cedars. The layered, drooping sprays make a dark outline against
// the lit stone without changing the campus planting order or random seed.
function lawn({K,box,face,api,pt,block}){
 const z=monument;
 box(0xa59e8d,K.stone,0,-.31,z,10.3,.445,7.44);
 box(0x708346,K.grass,0,.135,z,10.04,.051,7.23);
 block(0,z,10.24,7.4);
 let state=6123;
 const random=()=>((state=state*16807%2147483647)/2147483647);
 function cedar(x,z,h,r){
  const stem=[x,h,z];
  api.tube(0x503b2a,K.bark,pt([x,-.32,z]),pt(stem),h*.021,.035,9);
  for(let j=0;j<13;j++){
   const u=j/13,y=h*(.19+.81*u),len=r*(1-.81*u),n=10;
   for(let i=0;i<n;i++){
    const t=2*Math.PI*((i+.28*random())/n+.123*j),a=Math.cos(t),b=Math.sin(t);
    const L=len*(.64+random()*.6),lift=(random()-.61)*L*.45,level=y+(random()-.49)*.085*h;
    const at=(d,s,v)=>[x+L*d*a-b*s,level+lift*d+v+.22*L*(d-.57)**2,z+L*d*b+a*s];
    const color=api.tone(0x244331,.8+random()*.42+u*.1);
    if(j<11)api.tube(0x4f4438,K.bark,pt([x,y-.19,z]),pt(at(.82,0,.02)),.06,.018,4,false);
    for(let q=0;q<6;q++){
     const t=.12+.133*q,h0=(.049+.117*random())*L,span=(.235+random()*.13-.027*q)*L;
     const peak=at(t,0,h0+.1),tip=at(t+.33,0,.036);
     for(let f of [-1,1]){
      const cusp=at(t+.06+random()*.15,f*span,-.01-.164*random()*L);
      const base=at(t-.123,0,-.028);
      const under=at(t,0,-.19);
      face(color,K.hedge,peak,f===1?cusp:base,f===1?base:cusp);
      face(color,K.hedge,peak,f===1?tip:cusp,f===1?cusp:tip);
      if(q>=3){
       const leaf=at(t+.17,f*span*1.28,-.06*L);
       const base2=at(t+.1,f*span*.83,.03);
       const tip2=at(t+.11,f*span*.57,.027*L);
       face(color,K.hedge,cusp,leaf,tip2);
       face(color,K.hedge,base2,tip,tip2)
      }
      face(0x233c2a,K.hedge,under,f===1?base:cusp,f===1?cusp:base);
      face(0x29432e,K.hedge,under,f===1?cusp:tip,f===1?tip:cusp)
     }
    }
   }
  }
 }
 for(let f of [-1,1]){
  box(0xb6a78e,K.stone,18.6*f,-.31,6.28,16.64,.51,6.88);
  box(0x647439,K.grass,18.6*f,.2,6.28,16.36,.058,6.63);
  box(0x43562c,K.hedge,18.6*f,.26,9.14,16.12,.48,.72);
  block(18.6*f,6.28,16.61,6.86);
  cedar(11.61*f,6.78,f===1?11.46:9.42,3.67);
  cedar(16.21*f,5.89,f>0?8.52:6.73,2.98);
  cedar(21.12*f,6.92,9.89,3.31);
  cedar(25.18*f,6.09,7.25,2.21)
 }
}
// Stepped base and the inset ground spots.
function sculpture({K,box,api}){
 const z=monument,marble=0xe9e5da,shade=0xccc9c4;
 const {stone,plain,metal,glow}=K;
 box(0xbab2a5,stone,0,.16,z,5.87,.46,3.68);
 box(0xd4cdc2,stone,0,.62,z,4.51,.61,2.93);
 box(0xb5aca0,stone,0,1.23,z,3.08,.078,2.45);
 box(marble,stone,0,1.308,z,2.92,2.61,2.35);
 box(shade,stone,0,3.918,z,2.94,.058,2.39);
 box(0xe7e1d6,stone,0,3.976,z,2.55,.117,1.88);
 box(shade,stone,0,4.093,z,2.21,.075,1.41);
 for(const d of [-1,1])for(let i=-2;i<=2;i++){
  box(0x5a5750,metal,i*1.27,.61,z+1.66*d,.132,.023,.13);
  box(0xffffdf,glow,i*1.27,.634,z+1.66*d,.092,.01,.092)
 }
 stoneFigure(api,axis,front+z,4.168)
}
