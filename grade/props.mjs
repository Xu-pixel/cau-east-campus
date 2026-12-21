// Fixed street furniture. Orientation indices run clockwise from east.
// Survey routes keep their parking markings and seeded layout, with no
// vehicle meshes or invisible vehicle collision boxes.
const emptyBays={cycle(){},sedan(){},shuttle(){}};
export function addProps({box,flat,block,group,K},{fleetOnly=false}={}) {
  if(fleetOnly)return emptyBays;
  const {plain,metal,frame}=K;
  const chrome=0xb6bdbf,alloy=0x899399,black=0x1b262d,trim=0x383f42;
  const asphalt=0x51565b,paint=0xdedbc7,both=[-1,1];
  const directions=[[1,0],[0,1],[-1,0],[0,-1]];
  group('15 交通/南侧停车区');
  for(let j=0;j<=12;j++){
    const x=-37.91+2.795*j;
    flat(paint,plain,x,-.016,58.864,.083,5.36);
    if(j===12)break;
    flat(paint,plain,x+1.4,-.015,61.548,2.776,.08);
    for(const side of both)box(asphalt,plain,x+1.397+.747*side,-.022,61.166,.422,.096,.163)
  }
  group('15 交通/侧院停车带');
  const length=7*.912+.18;
  for(const s of both){
   flat(paint,plain,67.82+s*.976,-.043,28,.051,length);
   flat(paint,plain,67.82,-.043,28+s*length/2,2.006,.059)
  }
  // Paired recycling units with recessed aperture, steel legs and coloured insets.
  group('16 校园设施/分类回收箱');
  function bin(x,z,y,dir){
    const [a,bz]=directions[dir];
    const b=(c,k,u,h,v,w,t,d)=>box(c,k,x+a*u-bz*v,y+h,z+bz*u+a*v,a?w:d,t,a?d:w);
    b(trim,metal,0,0,0,1.014,.088,.403);
    b(black,frame,0,.085,0,.932,.722,.401);
    b(alloy,metal,0,.797,0,.963,.034,.458);
    b(trim,frame,0,.832,0,.865,.172,.249);
    for(const i of [-1,0,1])b(alloy,metal,.478*i,.059,0,.041,.968,.399);
    b(chrome,metal,0,1.006,0,1.077,.046,.529);
    b(trim,frame,0,1.052,0,.156,.013,.219);
    for(const s of both){
      const c=s>0?0x387376:0x38638b;
      b(c,metal,.239*s,.181,0,.417,.57,.419);
      for(const t of both){
        b(0xceddd6,metal,.239*s,.627,.212*t,.227,.021,.009);
        b(0xb1c6be,metal,.239*s,.549,.212*t,.126,.036,.009);
        b(trim,frame,.239*s,.841,.132*t,.378,.152,.042);
      }
    }
    block(x,z,a?1.03:.53,a?.53:1.03,.48,.71);
  }
  bin(-26.214,-10.9,0,0);
  bin(16.35,-10.627,0,0);
  bin(-32.921,7.761,0,1);
  bin(40.733,12.879,0,1);
  bin(-41.701,-42.113,.018,1);
  bin(52.88,-41.12,0,1);
  bin(-33.741,41.419,0,0);
  // Re-use the same metric street furniture on the west and north approaches.
  return {bin,...emptyBays};
}
