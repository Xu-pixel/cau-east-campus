// Planting records use final site metres here. Style 2 is a distant planting.
// Style 7 is a low grafted, weeping form of the pagoda tree.
export const weepingPagoda=7;
export const habits={
 pagoda:{bark:[0x564b3f,0x504339,0x62574b],foliage:[0x688046,0x78904b,0x608048],thickness:.0155,tile:0},
 ginkgo:{bark:[0x786c58,0x6f6457,0x837563],foliage:[0x859b46,0x90aa54,0x7f994b],thickness:.0117,tile:1},
 plane:{bark:[0x9c9586,0x988d79,0x8c856f],foliage:[0x748446,0x728855,0x789746],thickness:.018,tile:2},
 tulip:{bark:[0x696054,0x5d564c,0x675e4f],foliage:[0x5a7846,0x71944e,0x758a4d],thickness:.0148,tile:3},
 cedar:{bark:[0x5d5045,0x64594a,0x584a3d],foliage:[0x4c6d59,0x50705d,0x47664b],thickness:.014,tile:4},
 pine:{bark:[0x654738,0x6d5141,0x6c4d3f],foliage:[0x566f47,0x627747,0x506b48],thickness:.017,tile:4}
};

// Seed the tree, not the batch. Adding a planting or changing the winter
// brush strokes cannot re-roll another crown or move a summer branch.
export function series(initial){
 let s=initial;
 return (a=0,b=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return a+(b-a)*s/4294967296}
}

export function treeForm([x,z,h,r,style=0]){
 const seed=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663);
 const rand=series(seed^0x6a0939);
 const gate=z>158&&z<417&&(Math.abs(x+64.45)<.75||Math.abs(x+45.53)<.75);
 const library=x> -46&&x<69&&z>54.3&&z<55.4;
 const dorm=x>76&&x<110&&z>52&&z<55;
 const teaching=x> -208&&x< -66&&z> -7&&z<6;
 const veteran=teaching&&z<0;
 const engineer=x> -80&&x< -60&&z> -94&&z< -42;
 const garden=x> -47&&x<65&&z>5&&z<51;
 const opposite=z>65&&z<68&&x> -45&&x<52;
 const courtyard=x> -47&&x<65&&z> -136&&z<5;
 const plaza=garden||courtyard;
 const wrapped=plaza&&(x>12&&(z<0||x>42&&z<39)||z<0&&z> -40&&x< -26&&x> -35);
 const conifer=style===4||style===5;
 const plane=style===6||x>72&&x<77&&z<42&&z> -140||
  x>155&&x<175&&z>260&&z<345;
 const weeping=style===weepingPagoda;
 const species=weeping?'pagoda':style===5?'pine':style===4?'cedar':style===1||gate?'ginkgo':
  plane?'plane':veteran||engineer||style===3?'tulip':'pagoda';
 const habit=habits[species];
 const ginkgo=species==='ginkgo';
 const young=teaching&&z>0&&ginkgo;
 const old=library||dorm;
 const background=style===2&&!gate;
 const near=!background&&(plaza||old||opposite||plane||engineer||teaching||conifer||
   x> -186&&x<90&&z> -165&&z<65||z>=231&&z<265&&x> -65&&x<64);
 // Fork height, clear bole, aspect and crown suppression vary independently.
 // Rows have similar growing conditions. Only one sector of a crown is
 // shortened by its neighbour, avoiding uniform rotation of identical forms.
 const height=h*(library?.82:dorm?.96:plane?1.13:wrapped?.87:young?.95:
  veteran?1.08:1)*rand(.965,1.036);
 const reach=r*(library?1.12:dorm?1.22:plane?1.28:wrapped?.78:ginkgo?.96:veteran?1.11:1);
 const thickness=height*habit.thickness*rand(.886,1.082)*(young?.78:library?1.12:1);
 const fork=library?rand(2.24,2.56):dorm?rand(2.73,3.38):veteran?rand(3.97,4.64):
  young?rand(2.65,3.11):engineer?rand(1.96,2.58):plane?rand(2.51,3.14):
  wrapped?rand(1.89,2.3):garden&&!ginkgo?rand(1.81,2.34):
  Math.max(1.96,Math.min(3.64,height*rand(.218,.322)));
 const white=old||opposite||teaching||gate||engineer||plane||z>112&&z<131||x< -44&&z< -101;
 const wash=conifer||wrapped||young||plaza||weeping?0:white||rand()<.69?rand(.94,1.145):0;
 const phase=rand(0,2*Math.PI);
 const aspect=rand(.74,.99),gap=rand(0,Math.PI*2),loss=rand(.08,.38);
 const profile=a=>1-(1-aspect)*Math.sin(a-phase)**2-loss*Math.max(0,Math.cos(a-gap))**5;
 const choose=a=>a[Math.floor(rand(0,a.length))];
 return {seed,x,z,height,reach,thickness,fork,phase,profile,wash,wrapped,old,veteran,near,background,young,
  weeping,species,conifer,tile:habit.tile,bark:choose(habit.bark),tint:choose(habit.foliage)}
}
