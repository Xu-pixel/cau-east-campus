import {DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {frontage,roofEdge} from './marketFront.mjs';
import {club,oldHouses} from './lanternWalkPlan.mjs';

const sides=[-1,1],cream=0xf0e5c9,iron=0x363e3c;
// A profiled sign. Keep the counters empty so oblique views along the
// lane show the wall through the letters rather than four solid slabs.
function relief(s,x,y,z){
 const {quad,K}=s;
 function band(a,b,c,d,depth,color,side,k=K.plain){
  const local=(p,h)=>[x+p[0],y+p[1],z+h];
  const q=[a,b,c,d],v=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(v<0)q.reverse();
  const front=q.map(p=>local(p,depth)),back=q.map(p=>local(p,0));
  quad(color,k,...front);quad(side,K.frame,...back.slice().reverse());
  for(const i of [0,2]){
   const j=i+1;
   quad(side,K.plain,back[i],back[j],front[j],front[i])
  }
 }
 function disk(u,v,a,b,angle,color,offset=.175,n=22){
  const ca=Math.cos(angle),sa=Math.sin(angle),p=k=>{
   const t=k*2*Math.PI/n,l=a*Math.cos(t),m=b*Math.sin(t);
   return [x+u+l*ca-m*sa,y+v+l*sa+m*ca,z+offset]
  };
  const back=a=>[a[0],a[1],z+.024];
  for(let i=0;i<n;i++){
   const a=p(i),b=p(i+1);
   quad(color,K.plain,[x+u,y+v,z+offset],a,b);
   if(offset<=.18){
    quad(0x656755,K.frame,back(a),back(b),b,a);
    quad(0x878f69,K.frame,[x+u,y+v,z+.024],back(b),back(a))
   }
  }
 }
 const side=0xb5a688;
 function sweep(inner,outer,n){
  for(let j=1;j<=n;j++){
   const a=(j-1)/n,b=j/n;
   band(inner(a),inner(b),outer(b),outer(a),.254,cream,side)
  }
 }
 const block=(u,v,w,h)=>s.box(cream,K.plain,x+u,y+v,z+.127,w,h,.254);
 // I
 block(-2.628,.02,.146,.982);
 for(const v of [.021,.95])block(-2.628,v,.448,.066);
 // C with a heavier bowl and small terminals.
 const arc=(a,b,dx)=>t=>{
  const r=.67+(2*Math.PI-1.34)*t;
  return [-.951+a*Math.cos(r)+dx,.52+b*Math.sin(r)]
 };
 sweep(arc(.302,.439,.054),arc(.448,.515,0),32);
 for(const f of sides)block(-.609,f===1?.714:.095,.059,.221);
 // A
 const leg=(a,b,w)=>band([a-w,.043],[b-w,.986],[b+w,.986],[a+w,.043],.254,cream,side);
 leg(-.369,.001,.043);leg(.362,.026,.086);
 block(.012,.33,.556,.062);
 for(const u of [-.359,.359])block(u,.022,.297,.051);
 // U
 const bowl=(r,h)=>t=>[1.04-r*Math.cos(Math.PI*t),.381-h*Math.sin(Math.PI*t)];
 sweep(bowl(.271,.29),bowl(.397,.371),22);
 for(const f of sides){
  block(1.04+f*.334,.377,.126,.625);
  block(1.04+f*.334,.959,.294,.055)
 }
 // The small sprout on the photographed plinth is modelled in layers,
 // including leaf lobes, eye highlights, paws and a raised red heart.
 const u=-1.977;
 disk(u,.431,.494,.419,0,0x5c7541,.168);
 disk(u,.431,.472,.402,0,0xaccd73,.184);
 disk(u,.835,.045,.171,0,0x648049,.173);
 for(const f of sides){
  disk(u+.187*f,.958,.226,.137,-f*.334,0x567542,.166,16);
  disk(u+.187*f,.96,.211,.124,-f*.334,0xb1d676,.183,16)
 }
 disk(u,.507,.391,.222,0,0xf9f1d3,.199);
 for(const f of sides){
  const a=u+.183*f;
  disk(a,.525,.102,.135,.049*f,0x322822,.211,18);
  disk(a-.032,.588,.034,.032,.01,0xfffcdf,.222,10);
  disk(a+.054,.482,.018,.026,.01,0xc48668,.224,8);
  disk(a+.132*f,.408,.047,.021,0,0xe7947d,.221,10)
 }
 for(const f of sides)disk(u+f*.021,.454,.024,.008,-f*.271,0x5e4735,.233,8);
 const pt=j=>{
  const t=-j*Math.PI/14;
  return [x+u+.268*Math.pow(Math.sin(t),3),y+.277+.0121*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),z+.244]
 };
 for(let j=0;j<28;j++)quad(0xcd423e,K.plain,[x+u,y+.26,z+.244],pt(j),pt(j+1));
 for(const f of sides)disk(u+f*.292,.262,.067,.093,-f*.41,0xa6c969,.251,12);
 disk(u-.124,.357,.041,.016,.58,0xf99c7b,.255,9);
 // Four raised calligraphic glyphs and two fine dividers.
 const m=2.139;
 block(m,.011,.031,1.032);block(m,.507,1.054,.029);
 for(const [i,text] of [...'校友之家'].entries()){
  const a=x+m+(i%2-.5)*.539,b=y+(i<2?.784:.266);
  for(const f of [0,1])s.sign(text,a,b,z+(f?.24:.205),.471,.592,'s',f?'#f9ebcc':'#867658','serif')
 }
}
function installation(s,api){
 const {K,box,sign}=s,{x,z}=club;
 s.group('校友之家 · 萌芽与立体字');
 box(0x878277,K.granite,x,-.19,z,6.276,.331,.773);
 box(0xdccfb5,K.stone,x,.118,z,6.132,.437,.683);
 box(0xf2e7d5,K.plain,x,.131,z+.342,6.098,.397,.021);
 box(0xd0c0a5,K.stone,x,.538,z,6.16,.054,.697);
 for(const f of sides){
  const u=x+f*3.065;
  box(0xd8cbb2,K.stone,u,.14,z,.082,.365,.652);
  s.rod(0xd8cbb2,K.stone,[u,.505,z-.314],[u,.505,z+.314],.07,.07,8,true)
 }
 sign('你我的农大',x-1.298,.339,z+.368,1.961,.302,'s','#554132','serif');
 sign('共同的家园',x+1.303,.339,z+.368,1.96,.302,'s','#554132','serif');
 relief(s,x,.585,z-.154);
 s.block(x,z,6.22,.751,.71);s.glow(x,z+.658,4.33,2.64,.864);
 // Low uplights at the curb, outside the walking line.
 for(const f of sides){
  s.post(iron,K.metal,x+f*2.325,.026,z+.574,.089,.036,12);
  s.post(0xffebba,K.light,x+f*2.325,.062,z+.574,.071,.008,12);
  s.glow(x+f*2.325,z+.385,1.72,1.328,.69);
  api.info.push([DX(x+f*2.325),.097,DZ(z+.575),.23])
 }
 // Separate green direction blade beyond the installation, by the door.
 const u=x+1.886,v=z-.482;
 box(0xeee8d6,K.metal,u,-.085,v-.068,.082,2.59,.084);
 box(0x1c5742,K.frame,u,2.201,v,1.69,.446,.076);
 box(0xe1dcce,K.plain,u,2.126,v,1.68,.084,.082);
 sign('校友之家',u,2.437,v+.048,1.052,.235,'s','#f4eac7','serif');
 for(const f of sides){
  for(const k of sides)s.rod(cream,K.plain,[u+f*.736,2.42,v+.046],[u+f*.605,2.42+k*.062,v+.046],.012,.012,4)
 }
 s.block(u,v-.068,.101,.098,.16)
}
function portal(s,api,b){
 const {K,box}=s,x=b.axis,z=b.s;
 const f=frontage(s,'s',z);
 f.slab(0x827563,K.stone,x,.035,.268,3.614,3.083,.552);
 f.slab(0x3e4543,K.frame,x,.137,.551,2.66,2.854,.097);
 for(const a of sides){
  const u=x+.58*a;
  f.pane(b.no===6?0xbdccc6:0x789099,b.no===6?K.lit:K.window,u,.295,.615,1.11,2.574);
  f.pane(0xc4c6bf,K.metal,u,.264,.637,1.153,.209);
  f.pane(0xacb4ad,K.metal,u,2.279,.635,1.17,.083);
  f.slab(0xb5a98d,K.metal,x+.144*a,.994,.709,.036,.699,.051);
  f.slab(0xb0a190,K.stone,x+1.523*a,.116,.655,.338,2.782,1.138);
  f.slab(0xbcb29e,K.stone,x+1.521*a,.079,.662,.393,.534,1.176);
  f.slab(0xb6aa91,K.stone,x+1.521*a,2.702,.661,.416,.164,1.214)
 }
 f.slab(0xada697,K.stone,x,2.808,.844,4.426,.187,1.741);
 f.slab(0x47473f,K.metal,x,3.591,.824,4.456,.095,1.815);
 f.slab(0xe3dfcf,K.plaster,x,2.948,.901,4.172,.67,1.548);
 f.slab(0xffecc5,K.light,x,2.781,1.081,.961,.047,.106);
 api.info.push([DX(x),2.728,DZ(z+1.086),.37]);
 s.glow(x,z+1.481,2.84,2.71,.75);
 if(b.no===6)f.label('六 号 楼',x,3.291,1.699,1.206,.47,'#33332e','serif');
 // Low landing and a real sloping walkway face the lane. The rail runs
 // along the wall side so visitors can turn to the entrance from the west.
 box(0xb6aa98,K.granite,x,-.087,z+1.05,3.134,.284,1.62);
 box(0xbbaea3,K.stone,x,-.083,z+2.014,3.16,.192,.319);
 s.pad(x-1.416,z+.549,x+1.518,z+2.45);
 if(b.no!==6)return;
 const l=x+1.46,r=x+5.88,n=z+.487,t=z+1.844;
 s.quad(0xb9aa97,K.stone,[l,.197,n],[l,.197,t],[r,.023,t],[r,.023,n]);
 s.quad(0x8d877c,K.stone,[l,-.12,t],[r,-.12,t],[r,.023,t],[l,.197,t]);
 s.pad(l-.36,n,r,t+.22);
 for(const v of [n,t]){
  for(let j=0;j<=12;j++){
   const u=l+(r-l)*j/12,h=.197-.174*j/12;
   s.post(iron,K.metal,u,h,v,j%4?.015:.026,.827,5)
  }
  for(const h of [.13,.811])s.rod(iron,K.metal,[l,h+.197,v],[r,h+.023,v],.026,.026,7);
  s.block((l+r)/2,v,r-l,.067,.14)
 }
}
function shell(s,api,b){
 const {K,box}=s,{no,l,n,r,s:t,axis}=b;
 const x=(l+r)/2,z=(t+n)/2,d=t-n,w=r-l;
 s.group(['五','六','七'][no-5]+'号楼 · 砖墙与白窗');
 const brick=[0x9e856a,0x9a8063,0x99866c][no-5];
 box(brick,K.brick,x,-.42,z,w,7.956,d);
 box(0xb3a693,K.stone,x,-.266,z,w+.094,1.217,d+.091);
 box(0x8d806f,K.stone,x,.928,z,w+.187,.128,d+.194);
 box(0xa3967f,K.stone,x,7.141,z,w+.206,.141,d+.214);
 box(0xd3c7b4,K.stone,x,7.39,z,w+.659,.24,d+.664);
 box(0x766f64,K.zinc,x,7.624,z,w+.29,.062,d+.285);
 roofEdge(s,b,7.668);
 for(const [dir,v,u,h] of [['s',t,axis,w],['n',n,x,w],['e',r,z,d],['w',l,z,d]]){
  const f=frontage(s,dir,v),front=dir==='s',count=dir==='n'||front?4:1;
  for(let j=-count;j<=count;j++){
   const a=u+j*(h-4.71)/(count*2);
   for(let level=0;level<2;level++){
    if(!j&&!level&&front)continue;
    const id=(j+6)*11+level*5+no*9+(dir==='n'?4:0);
    const left=front&&j===-1;
    const tall=front&&!j;
    const y=level*3.43+(tall?1.097:1.273);
    f.window(a,y,tall?1.861:1.389,tall?2.288:1.987,2,left&&!level||tall?2:id,.028,level===0&&!front);
    f.slab(0xc1b092,K.stone,a,y+2.012+(tall?.3:0),.038,tall?2.07:1.62,.138,.098);
    if(!tall&&id%4===1&&!(no===6&&left&&!level))f.condenser(a+(front&&j<0?-.84:.55),y-.526,.13)
   }
  }
  if(!front)continue;
  for(let i=-1;i<=1;i+=2){
   const u=axis+i*(w/2-1.024);
   f.slab(0x775840,K.brick,u,1.04,.097,.321,6.148,.198);
   f.slab(0xb9aa96,K.stone,u,.933,.132,.421,.182,.241);
   f.slab(0x65584b,K.metal,u-i*.328,.139,.173,.106,7.312,.104);
   for(const y of [.65,2.49,4.27,6.44])f.slab(0x50463c,K.metal,u-i*.328,y,.173,.128,.081,.128)
  }
  for(let j=0;j<Math.floor(w/.66);j++)f.slab(0x968469,K.brick,x-w/2+.387+j*.66,7.244,.108,.225,.182,.295)
 }
 portal(s,api,b)
}
export function alumniLane(api,layout){
 const s=siteTools(api,layout,'老图书馆后街');
 for(const b of oldHouses)shell(s,api,b);
 installation(s,api)
}
