// Shared raster, separate placements. A row of wide shop signs would
// otherwise leave enough scattered space for the smaller single glyphs
// but no continuous strip for the next sign. Pack widest first and fill
// those gaps without changing raster widths or the 2048² texture budget.
export function labelSlots(signs){
 const cells=new Map(),rows=[],height=126;
 const placements=signs.map(({text,w,color,style},source)=>{
  // Narrow plate digits share the same 48 px raster across the campus,
  // regardless of the local survey stretch. Keep full shop and hall signs.
  // The smaller return-wall addresses use the entrance plate's glyphs.
  const raster=style==='gable'?'housing':style;
  const dw=raster==='housing'?96*text.length:Math.min(2016,Math.max(226,Math.round(186*w),text.length*45));
  const key=JSON.stringify([text,color,raster,dw]);
  if(!cells.has(key))cells.set(key,{col:0,row:0,dw,dh:height,source});
  return cells.get(key)
 });
 for(const slot of [...cells.values()].sort((a,b)=>b.dw-a.dw)){
  let i=rows.findIndex(col=>col+slot.dw+12<=4096);
  if(i<0){i=rows.length;rows.push(0)}
  slot.row=i;
  slot.col=rows[i];
  rows[i]+=slot.dw+10
 }
 // Keep a four-pixel gutter and the original aspect ratio even on a
 // crowded sheet. Wider bilingual labels keep their full horizontal detail.
 const stride=Math.min(height+8,Math.floor(2048/Math.max(1,rows.length))*2);
 if(stride<90)throw Error('标识图集空间不足');
 for(const slot of cells.values()){
  slot.row*=stride;slot.dh=stride-8
 }
 return placements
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
   g.font=(style==='serif'||style==='carved'?'bold 99px KaiTi,SimSun,serif':'500 96px "PingFang SC","Microsoft YaHei",sans-serif');
   g.translate(col+dw/2,row+dh/2+3*dh/126);
   g.scale((dw*.95)/g.measureText(text).width,dh/126);
   // Bake the shallow shadow once, so the lettering and its shadow
   // never fight for depth when seen obliquely down the street.
   if(style==='fascia'||style==='carved'){
    g.fillStyle=style==='fascia'?'#6f3228':'#b6997a';
    g.fillText(text,3,5);g.fillStyle=color
   }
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
   ink.push(style==='lit'||style==='fascia'?1:0);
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
