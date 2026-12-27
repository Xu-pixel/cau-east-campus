import {shell,coat,sub,unit,cross} from './rideMesh.mjs';
import {addDriver} from './shuttleDriver.mjs';

// A single instanced primitive for every object, including the cloth.
// Its first two matrix columns span a triangle. The third carries the
// face normal, so Three can use the same vertex inputs on both drivers.
export function lifeGeometry(T,compact){
 const parts=[];
 function part(kind,a=0,b=0,c=0){
  const shape=shell();
  parts.push({shape,attributes:[kind,a,b,c]});
  return shape
 }
 const body=part(0),{box,quad,rod}=body;
 const pine=0x00614f,verdigris=0x038270,ivory=0xfff1cf,trim=0xffba4b,
       metal=coat(0x879693,.65),rubber=0x15232a,seat=0x384d49,
       glass=coat(0x375b66,1),lamp=coat(0xffe2ad,2),tail=coat(0xeb4431,1.7);
 // Short electric cart. Open sides leave sightlines through the benches.
 box(rubber,0,.29,0,1.46,.19,3.66);
 box(pine,0,.465,0,1.63,.23,3.86);
 box(0x766c5d,0,.586,.023,1.52,.06,3.68);
 box(ivory,0,.805,-1.68,1.62,.54,.514);
 box(verdigris,0,.728,-1.86,1.67,.306,.22);
 box(rubber,0,.392,-1.95,1.62,.115,.105);
 box(trim,0,.91,-1.947,1.6,.039,.019);
 box(ivory,0,.847,1.77,1.62,.59,.344);
 box(pine,0,.729,1.926,1.61,.32,.08);
 box(rubber,0,.414,1.95,1.6,.115,.109);
 box(trim,0,1.048,1.95,1.6,.043,.018);
 box(ivory,0,2.174,.01,1.82,.122,3.986);
 box(pine,0,2.112,.01,1.837,.1,4.01);
 box(trim,0,2.045,.01,1.824,.038,3.99);
 box(0xfdf5db,0,2.247,.02,1.626,.048,3.677);
 box(0x7c9994,0,2.277,.35,1.02,.023,1.07);
 for(const z of [-1.278,-.2,.92])box(lamp,0,2.046,z,.83,.045,.08);
 // Sloped windscreen, wiper, protected turn indicators and split headlamps.
 quad(glass,[-.766,1.048,-1.854],[-.766,2.082,-1.548],[.766,2.082,-1.548],[.766,1.048,-1.854]);
 rod(rubber,[.56,1.09,-1.862],[.062,1.291,-1.8],.016,.017,5);
 rod(rubber,[.04,1.28,-1.807],[-.427,1.62,-1.708],.012,.012,5);
 box(rubber,0,1.913,-1.62,1.48,.198,.08);
 for(const d of [-1,1]){
  const x=d*.776;
  rod(pine,[x,1.027,-1.86],[x,2.096,-1.548],.052,.046,7);
  for(const z of [-.745,.595,1.751])rod(pine,[x,.546,z],[x,2.082,z],.042,.039,7);
  rod(metal,[x,1.32,-1.776],[x,1.09,-.786],.025,.025,5);
  rod(rubber,[x,1.743,-1.699],[d*.997,1.77,-1.785],.023,.023,5);
  box(pine,d*1.01,1.731,-1.79,.118,.183,.123);
  box(metal,d*1.01,1.731,-1.724,.102,.151,.017);
  box(ivory,d*.824,.515,0,.032,.055,3.736);
  box(trim,d*.83,.429,0,.035,.047,3.82);
  for(const z of [-.708,.547]){
   box(verdigris,x,.778,z,.074,.47,.431);
   box(trim,d*.818,.882,z,.02,.044,.424);
   rod(metal,[x,1.012,z],[x,1.27,z],.021,.022,5)
  }
  for(const z of [-.084,1.147]){
   box(rubber,d*.841,.3,z,.233,.063,.747);
   box(trim,d*.96,.29,z,.021,.042,.701)
  }
  box(rubber,d*.572,.74,-1.984,.3,.17,.04);
  box(lamp,d*.56,.764,-2.009,.214,.087,.027);
  box(trim,d*.702,.749,-2.01,.045,.107,.024);
  box(tail,d*.636,.838,1.977,.158,.23,.039);
  box(lamp,d*.636,.776,2.001,.149,.041,.019);
  // Gold route chevrons on the rear corners.
  for(let j=0;j<3;j++)box(trim,d*(.215+.095*j),.947,1.956,.042,.06,.029);
  for(const z of [-1.211,1.27]){
   const w=part(1,z);
   const wheel=(col,start,end,r,sides)=>w.rod(col,[d*start,.287,z],[d*end,.287,z],r,r,sides);
   wheel(0x182126,.613,.864,.29,compact?10:16);
   wheel(metal,.861,.883,.179,10);
   wheel(pine,.882,.898,.091,8);
   for(let j=0;j<5;j++){
    const a=j*Math.PI*.4;
    w.box(0x38413e,d*.887,.287+.129*Math.cos(a),z+.129*Math.sin(a),.017,.045,.045)
   }
  }
 }
 for(const z of [-.96,.23,1.419]){
  box(pine,0,.717,z,1.36,.25,.331);
  box(seat,0,.887,z,1.415,.119,.434);
  box(0x8b6644,0,1.083,z+.188,1.41,.461,.084);
  box(seat,0,1.129,z+.13,1.34,.369,.095);
  box(0x977b54,0,1.285,z+.187,1.37,.026,.106);
  for(const d of [-1,1]){
   rod(metal,[d*.697,.873,z-.164],[d*.697,1.101,z-.164],.023,.023,5);
   rod(metal,[d*.697,1.101,z-.164],[d*.697,1.101,z+.22],.025,.025,5)
  }
 }
 rod(rubber,[-.36,1.048,-1.622],[-.36,1.192,-1.239],.03,.045,6);
 addDriver(body,compact);
 // The same leaf mark as the side paintwork, drawn entirely in geometry.
 for(const z of [-1.968,1.982]){
  const y=z<0?.981:1.032;
  for(const d of [-1,1]){
   quad(pine,[0,y,z],[d*.103,y-.015,z],[d*.138,y+.081,z],[d*.037,y+.066,z])
  }
  box(0x1a342e,0,.592,z,.435,.113,.064);
  for(const d of [-1,1])box(ivory,d*.099,.598,z+Math.sign(z)*.034,.084,.043,.008)
 }
 // Sheet decals have no hidden back/edge faces. The 01 on both ends
 // matches the passenger bar and also reads in the chase camera.
 const badge=(c,x,y,z,w,h)=>body.patch(c,[x,y,z],[w*Math.sign(z),0,0],[0,h,0]);
 const led=coat(0xffca6c,1.76);
 box(rubber,0,2.13,2.02,.494,.196,.037);
 for(const [j,row] of ['1110010','1010110','1010010','1010010','1110111'].entries()){
  for(let k=0;k<row.length;k++)if(row[k]==='1'){
   const u=(k-3)*.036,v=(2-j)*.031;
   badge(led,-u,1.91+v,-1.669,.029,.026);
   badge(led,u,2.13+v,2.048,.03,.026)
  }
 }
 for(const d of [-1,1]){
  badge(trim,d*.56,2.121,2.025,.53,.014);
  badge(trim,d*.47,1.91,-1.667,.48,.011)
 }
 // Timber slats and two side straps on the back of the last bench.
 for(const y of [1.002,1.098,1.194])badge(0x604631,0,y,1.655,1.38,.011);
 for(const d of [-1,1]){
  badge(pine,.563*d,1.115,1.661,.051,.334);
  for(const y of [1,1.241])badge(metal,.563*d,y,1.667,.021,.021)
 }
 // A small inset underbody contact, kept clear of the road markings.
 box(0x262a2c,0,.041,0,1.41,.028,3.28);

 // The middle of the three existing flagpoles on the Olympic forecourt.
 const cloth=part(2),cols=compact?15:24,rows=compact?7:12;
 const point=(i,j)=>[-25.235+3.15*i/cols,16.92-2.1*j/rows,230.32];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  cloth.quad(0xe5181f,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
 }
 // One flock. Each wing is hinged at the body, never translated as a sprite.
 const formation=[[0,0,0],[-3.4,.7,2.6],[-6.3,1.3,-4.6],[-8.2,-.5,4.9],[-11.9,2.3,-7.24],[-15,1.32,9.18],[-18,2,10.6],[-23,-1.2,-12.5]];
 for(const [i,[x,y,z]] of formation.slice(0,compact?5:8).entries()){
  const bird=part(3,i*1.73,z,x),ink=0x2a3841;
  bird.quad(ink,[x+.48,y,z],[x,y+.08,z-.112],[x-.42,y,z],[x,y+.08,z+.112]);
  for(const d of [-1,1]){
   bird.quad(ink,[x+.2,y,z],[x+.234,y+.125,z+d*.354],[x-.29,y+.036,z+d*.46],[x-.25,y,z]);
   bird.quad(ink,[x+.234,y+.125,z+d*.354],[x-.268,y+.101,z+d*.956],[x-.29,y+.036,z+d*.46]);
   bird.quad(ink,[x-.2,y,z],[x-.56,y+.068,z+d*.199],[x-.36,y+.04,z])
  }
 }
 // Seeds are fixed; seasons, droop and wind only change uniforms.
 for(let i=0;i<(compact?9:21);i++){
  const leaf=part(4+i%3,i*.61803399%1,i*2.479,1+(i%7)*.073);
  for(const d of [-1,1]){
   leaf.quad(i%2?0xffbc26:0xf8da43,[0,-.039,0],[d*.057,.023,0],[d*.036,.05,.008],[0,.038,0])
  }
 }

 const size=parts.reduce((n,{shape})=>n+shape.indices.length/3,0);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));
 g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));
 const colors=new T.InstancedBufferAttribute(new Float32Array(size*4),4);
 const motion=new T.InstancedBufferAttribute(new Float32Array(size*4),4);
 g.setAttribute('lifePaint',colors);
 g.setAttribute('lifePart',motion);
 function fill(mesh){
  const m=new T.Matrix4();let slot=0;
  for(const {shape:{indices,positions,paint},attributes} of parts){
   const vertex=i=>positions.slice(i*3,i*3+3);
   for(let j=0;j<indices.length;j+=3){
    const idx=indices[j],a=vertex(idx),u=sub(vertex(indices[j+1]),a),v=sub(vertex(indices[j+2]),a),n=unit(cross(u,v));
    m.set(u[0],v[0],n[0],a[0],u[1],v[1],n[1],a[1],u[2],v[2],n[2],a[2],0,0,0,1);
    mesh.setMatrixAt(slot,m);
    colors.setXYZW(slot,...paint.slice(idx*4,idx*4+4));
    motion.setXYZW(slot++,...attributes)
   }
  }
  if(T.NodeMaterial){
   // Use the actual packed triangle before the motion function. Three r180
   // would otherwise apply its instance transform after positionNode.
   const basis=new T.InstancedInterleavedBuffer(mesh.instanceMatrix.array,16);
   for(const [i,name] of ['lifeU','lifeV','lifeFace','lifeOrigin'].entries()){
    g.setAttribute(name,new T.InterleavedBufferAttribute(basis,3,i*4))
   }
  }
 }
 return {g,size,fill}
}
