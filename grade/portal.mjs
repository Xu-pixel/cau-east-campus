// South entrance. The plan gives a single drum between two pairs of hinged doors.
// The dark head, slender mullions and opening on the right follow the front photograph.
// All setting-out dimensions are visual estimates in metres, relative to the plaza.
export function portal({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,group,K,info,blender}){
 const {plain,stone,glass,frame,metal,curtain,entry,light,tile}=K;
 const {sin,cos,PI}=Math;
 const L=-10.78,R=5.1,center=1.22,left=-2.66,d=-45.59;
 const black=0x182029,rail=0x283442,grey=0x434d55,steel=0x848e92,gasket=0x11191f;
 const two=[-1,1];
 function frameBar(x,y,w,h,depth=.105,frontZ=d+.085,c=rail,k=frame){
   box(c,k,x,y,frontZ-depth/2,w,h,depth);
 }
 function pin(x,y,z,r=.006){
   tube(steel,metal,[x,y,z-.002],[x,y,z+.004],r,r*.89,8);
 }
 function pull(x,y,z,len,r=.0145,offset=.074){
   for(let h of [y+.086,y+len-.086]){
    tube(steel,metal,[x,h,z-.008],[x,h,z+.015],r*2.07,r*2,16);
    tube(0x929a9d,metal,[x,h,z],[x,h,z+offset],r*.86,r*.85,10);
   }
   post(0xa6afb1,metal,x,y,z+offset,r,len,14);
   for(let h of [y,y+len-.012])post(grey,metal,x,h,z+offset,r+.0006,.012,12);
 }
 function grid(a,b,y0,y1,n,rows,base=false){
   const w=(b-a)/n,levels=[y0,...rows,y1],W=base?.061:.049;
   for(let i=0;i<n;i++){
     let x=a+(i+.5)*w;
     for(let j=0;j<levels.length-1;j++){
       let y=levels[j],h=levels[j+1]-y;
       box(0x315064,curtain,x,y+.01,d-.017,w-.018,h-.017,.037);
       for(let s of two)frameBar(x+s*(w/2-W/2-.009),y+.021,.014,h-.035,.034,d+.023,gasket);
     }
   }
   for(let i=0;i<=n;i++){
     let x=a+w*i;
     frameBar(x,y0,W,y1-y0,.153,d+.078,rail);
     frameBar(x,y0,W-.011,y1-y0,.011,d+.089,grey);
     frameBar(x-.006,y0,.01,y1-y0,.008,d+.09,black);
   }
   for(let h of rows)frameBar((a+b)/2,h-.024,b-a,.048,.117,d+.072,rail);
   if(base){
     frameBar((a+b)/2,.027,b-a,.1,.144,d+.084);
     frameBar((a+b)/2,.127,b-a,.017,.123,d+.091,grey);
   }
 }
 // Ground row, a single dark lintel and the alternating bands above it.
 group('04 南门/左侧固定幕墙与窄横梁');
 grid(L,left,.038,3.156,8,[],true);
 frameBar((L+R)/2,3.117,R-L,.198,.26,d+.128,black);
 frameBar((L+R)/2,3.274,R-L,.028,.137,d+.134,grey);
 frameBar((L+R)/2,3.105,R-L,.024,.202,d+.139,gasket);
 group('04 南门/通高蓝灰玻璃与竖梃');
 grid(L,3.2,3.297,10.411,21,[4.012,6.55,7.82]);
 grid(3.2,R,3.297,6.55,3,[4.012]);
 for(let i=0;i<=24;i++){
   const X=L+i*(3.2-L)/21,H=i<=21?7.105:3.241;
   frameBar(X,3.301,.076,H,.307,d+.327,0x243335);
   frameBar(X+.032,3.305,.024,H-.012,.054,d+.353,0x93a3a4);
   for(let h of [5.18,7.788])if(h<3.301+H)frameBar(X,h,.113,.041,.253,d+.341,0x4b5c60)
 }
 grid(6.93,8.982,0,2.97,3,[],true);
 frameBar(7.95,2.83,2.05,.145,.18,d+.11);
 // A backing within the recess, with a void for the revolving door.
 box(black,plain,-6.72,.01,d-.258,8.126,3.147,.214);
 box(black,plain,.2,3.3,d-.29,22.46,15.2,.178);
 block((L+10.28)*.5,d-.36,10.28-L,.986,.6,.5);
 for(let x of [-10.78,10.28]){
   const s=x<0?1:-1,off=x+s*.049;
   group('04 南门/'+(s>0?'西':'东')+'侧内返玻璃与包边');
   for(let i=0;i<4;i++){
     const z=-45.045+i*1.081;
     for(let [y,h] of [[.015,3.1],[3.14,.91],[4.05,2.48],[6.54,1.28],[7.82,2.57],[10.39,2.6],[13,2.63],[15.64,2.8]]){
       box(0x283f51,curtain,off,y,z,.063,h-.025,1.024);
       box(rail,frame,off+s*.038,y,z,.076,.044,1.083)
     }
     box(rail,frame,off+s*.041,.015,z-.54,.082,18.31,.063);
   }
   // Narrow dark glazing in the jamb just behind the outer stone.
   let cx=x<0?-12.066:x-s*.521;
   for(let j=0;j<2;j++)box(0x344a56,curtain,cx+(j-.5)*.454,0,-40.945,.431,16.73,.081);
   for(let j=-1;j<=1;j++)box(rail,frame,cx+j*.451,.014,-40.887,.037,16.76,.093);
   for(let y of [2.95,4.05,6.55,7.83,10.39,12.99,15.62])box(rail,frame,cx,y,-40.872,.94,.042,.085);
   if(x<0){
     box(0xe7e5dc,plain,cx,2.846,-40.799,.966,.417,.079);
     frameBar(cx,.052,.91,.078,.042,-40.842);
     pull(cx+.284,.94,-40.879,.761,.013,.063);
     tube(0x244050,frame,[cx-.335,3.058,-40.758],[cx-.335,3.058,-40.737],.083,.083,18);
     for(let j of [0,1])front(0x294156,frame,cx+.064,2.986+j*.092,-40.75,j?.52:.38,.033);
   }
 }
 const radius=1.873,zCenter=-46.97;
 group('04 南门/两侧深色双扇平开门');
 for(let s of two){
    const mid=center+s*2.89,outer=center+s*3.88,edge=center+s*1.9;
    frameBar(outer,.018,.108,3.107,.167,d+.101);
    frameBar(edge,.025,.11,3.101,.18,d+.089);
    frameBar(mid,2.827,1.896,.294,.145,d+.029,rail);
    frameBar(mid,2.84,1.805,.231,.066,d+.044,grey);
    frameBar(mid,2.87,1.76,.162,.052,d+.052,rail);
    for(let i of two){
      const gap=.93,x=mid+i*gap*.5;
      box(0x3a5360,entry,x,.042,d-.008,gap-.067,2.75,.035);
      for(let a of two){
        frameBar(x+gap*.461*a,.028,.061,2.818,.104,d+.057);
        frameBar(x+gap*.421*a,.052,.013,2.751,.032,d+.03,gasket);
      }
      frameBar(x,.036,.919,.116,.099,d+.052);
      frameBar(x,2.723,.917,.117,.101,d+.052);
      frameBar(x,.049,.76,.08,.111,d+.064,grey);
      frameBar(x,1.04,.86,.03,.047,d+.03,grey);
      for(let j=0;j<10;j++)front(0x83959a,plain,x+(j-4.5)*.079,1.108,d+.021,.036,.024);
      pull(mid+i*.105,.775,d+.018,1.114);
      for(let y of [.31,1.32,2.465]){
        const X=mid+i*.907;
        post(grey,metal,X,y,d+.064,.021,.141,12);
        post(steel,metal,X,y+.067,d+.064,.022,.011,10);
        for(let u of [.014,.122])pin(X-i*.023,y+u,d+.056);
      }
      box(grey,metal,x+i*.168,2.68,d+.097,.28,.084,.081);
      tube(grey,metal,[x+i*.168,2.76,d+.104],[x-i*.112,2.819,d+.116],.012,.013,8);
      box(rail,frame,mid+i*.086,1.173,d+.056,.052,.095,.054);
    }
    box(0x768188,metal,mid,.011,d+.151,1.883,.032,.305);
    for(let i=0;i<4;i++)flat(black,frame,mid,.044,d+.109+i*.044,1.81,.008);
 }

 // The drum is primarily on the inside. Its leading edge is just 0.49 m
 // ahead of the outer glazing, below the dark horizontal head.
 group('04 南门/单樘内收转门与十字门扇');
 const P=(a,r,y)=>[center+r*cos(a),y,zCenter+r*sin(a)];
 post(0x414848,frame,center,.009,zCenter,radius+.012,.035,64);
 post(0x232e35,frame,center,2.84,zCenter,radius+.016,.26,64);
 post(0x414c52,metal,center,3.076,zCenter,radius+.021,.022,64);
 post(0x131d23,frame,center,2.831,zCenter,radius+.022,.016,64);
 post(0x37444f,frame,center,2.812,zCenter,radius-.085,.03,64);
 post(0x222e39,frame,center,.04,zCenter,.105,2.796,16);
 for(let y of [.074,2.741])post(grey,metal,center,y,zCenter,.146,.073,24);
 for(let i=0;i<4;i++){
   let a=PI*(i*.5+.25);
   let u=P(a,.089,.1),v=P(a,radius-.048,.1);
   face(0x374d58,entry,u,v,P(a,radius-.048,2.797),P(a,.089,2.797));
   post(black,frame,v[0],.04,v[2],.034,2.79,9);
   for(let h of [.126,1.067,2.751]){
     let r=h===1.067?.023:.054;
     tube(rail,frame,P(a,.072,h),P(a,radius-.033,h),r,r,6)
   }
   for(let j=0;j<15;j++){
     let r=.218+j*.098;
     face(0x7c8f91,plain,P(a,r,1.167),P(a,r+.043,1.167),P(a,r+.043,1.193),P(a,r,1.193))
   }
 }
 for(let i=0;i<2;i++){
   const from=i*PI-.78;
   for(let j=0;j<24;j++){
     const a=from+1.56*j/24,b=from+1.56*(j+1)/24;
     face(0x3b5667,entry,P(b,radius,.081),P(a,radius,.081),P(a,radius,2.832),P(b,radius,2.832));
     if(j%8===0||j===23){
       let q=P(j===23?b:a,radius,.01);
       post(rail,frame,q[0],.036,q[2],j===0||j===23?.046:.016,2.791,12)
     }
     for(let h of [.111,1.09,2.78]){
       let r=h===1.09?.021:.048;
       tube(rail,frame,P(a,radius,h),P(b,radius,h),r,r,6,false)
     }
   }
   let q=P(PI*(.37+i*.26),radius*.72,2.8);
   post(0xdedfd9,light,q[0],2.797,q[2],.061,.019,12);
 }
 for(let j=0;j<48;j++){
   const a=2*PI*j/48,b=a+2*PI/48;
   tube(grey,metal,P(a,radius-.028,.04),P(b,radius-.028,.04),.014,.014,6,false)
 }
 box(rail,frame,center,2.949,zCenter+radius+.019,.323,.111,.061);
 front(gasket,frame,center,2.968,zCenter+radius+.051,.212,.067);
 // The inner porch and second bank of doors are visible only across the drum.
 box(black,frame,center,0,-49.38,7.81,3.26,.17);
 for(let i=0;i<8;i++){
    let x=center+(i-3.5)*.967;
    box(0x536776,entry,x,.083,-49.241,.931,2.911,.057);
    frameBar(x-.475,.023,.052,2.999,.118,-49.156);
    frameBar(x,1.084,.948,.053,.058,-49.174);
 }
 box(black,frame,center,2.97,-47.287,7.846,.136,4.07);
 for(let s of two)box(0x394550,frame,center+s*3.879,.025,-47.36,.063,3.134,3.79);
 flat(0x596064,tile,center,.028,-47.42,7.82,3.86);
 for(let i=0;i<10;i++){
    let x=center+(i-4.5)*.354;
    block(x,zCenter+Math.sqrt(radius*radius-Math.pow(x-center,2))*.5,.36,Math.sqrt(radius*radius-Math.pow(x-center,2))+.095,0)
 }
 halo(center,-45.31,8.55,2.92,.12);
 // The plaza lights spill across the threshold and the stone sidewall.
 halo(-2.9,-42.41,16.4,5.61,.102);
 halo(-11.74,-41.1,4.05,2.73,.134);
}
