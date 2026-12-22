// Both halls repeat the same banner lettering. Reuse the raster, keeping
// placement, orientation and size on each individual sign's geometry.
export function labelSlots(signs){
 const {min,max,round}=Math;
 const cells=new Map();
 let row=0,col=0;
 return signs.map(({text,w,color,style},source)=>{
  const dw=min(2016,max(226,round(186*w),text.length*45)),dh=126;
  const key=JSON.stringify([text,color,style,dw]);
  if(cells.has(key))return cells.get(key);
  if(col+dw+12>4096){row+=dh+8;col=0}
  if(row+dh>4096)throw Error('标识图集空间不足');
  const cell={col,row,dw,dh,source};
  cells.set(key,cell);col+=dw+10;
  return cell
 })
}

// One high-resolution glyph atlas for both renderers. Reserve extra width for bilingual names.
export function makeLabels(T,data){
 const sheet=document.createElement("canvas");sheet.width=sheet.height=2048;
 const slots=labelSlots(data.signs);
 let g=sheet.getContext("2d"),geometry=new T.BufferGeometry(),pts=[],ink=[],uv=[],ind=[];
 g.scale(.5,.5);
 for(const [index,{text,x,y,z,w,h,dir,color,style}] of data.signs.entries()){
  const {col,row,dw,dh,source}=slots[index];
  if(index===source){
   g.save();g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';
   g.font=(style==='serif'?'bold 99px KaiTi,SimSun,serif':'500 96px "PingFang SC","Microsoft YaHei",sans-serif');
   g.translate(col+dw/2,row+dh/2+3);
   g.scale((dw*.95)/g.measureText(text).width,1);
   g.fillText(text,0,0);g.restore()
  }
  let p=new T.Vector3(x,y,z),a=new T.Vector3(w/2,0,0),b=new T.Vector3(0,h/2,0);
  if(typeof dir==='number')a.set(Math.sin(dir)*w/2,0,-Math.cos(dir)*w/2);
  if(dir==='e')a.set(0,0,-w/2);
  if(dir==='n')a.set(-w/2,0,0);
  if(dir==='w')a.set(0,0,w/2);
  if(dir==='westDown'){a.set(0,-w/2,0);b.set(0,0,h/2)}
  if(dir==='vertical'){a.set(0,-w/2,0);b.set(0,0,-h/2)}
  if(dir==='ground')b.set(0,0,-h/2);
  if(dir==='floor'){a.set(0,0,w/2);b.set(h/2,0,0)}
  let k=pts.length/3;
  for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   pts.push(...p.clone().addScaledVector(a,i*2-1).addScaledVector(b,j*2-1).toArray());
   ink.push(style==="lit"?1:0);
   uv.push((col+i*dw)/4096,1-(row+(1-j)*dh)/4096);
  }
  ind.push(k,k+1,k+2,k,k+2,k+3);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));geometry.setIndex(ind);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('shine',new T.Float32BufferAttribute(ink,1));
 const atlas=new T.CanvasTexture(g.canvas);atlas.anisotropy=8;
 return {geometry,atlas}
}
