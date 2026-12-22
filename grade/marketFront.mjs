// Site metres. u increases east along a north/south frontage, south along
// an east/west frontage. A positive offset always faces the street.
export function frontage(s,dir,v){
 const across=dir==='n'||dir==='s',out=dir==='n'||dir==='w'?-1:1;
 const right=across?out:-out;
 function point(u,y,o){return across?[u,y,v+out*o]:[v+out*o,y,u]}
 function slab(c,k,u,y,o,w,h,d){
  s.box(c,k,...point(u,y,o),across?w:d,h,across?d:w)
 }
 function pane(c,k,u,y,o,w,h){
  const a=u-right*w/2,b=u+right*w/2;
  s.quad(c,k,point(a,y,o),point(b,y,o),point(b,y+h,o),point(a,y+h,o))
 }
 function label(text,u,y,o,w,h,color,style){
  s.sign(text,...point(u,y,o),w,h,dir,color,style)
 }
 const {K}=s;
 // Fabricated window strips are a single exterior skin. Only projecting
 // sills, bars and air conditioners need solid depth.
 function window(u,y,w,h,n,id,offset=.025,bars=false){
  const light=0xd1d3ca,edge=offset+.016;
  pane(0x343837,K.frame,u,y-.033,offset,w+.116,h+.082);
  pane(light,K.frame,u,y,edge,w,h);
  const step=(w-.064)/n;
  for(let j=0;j<n;j++){
   const m=u+(j-(n-1)/2)*step,i=(id*13+j*7)%17;
   const c=[0x465761,0x627680,0x728384,0x485657,0x5a6f7c][i%5];
   pane(c,id%7===2||id%13===6?K.lit:K.window,m,y+.063,edge+.02,step-.059,h-.123);
   if(i%6===3)pane(0xa8a494,K.blind,m,y+.41*h,edge+.035,step-.063,h*.55)
  }
  pane(light,K.metal,u,y+h*.696,edge+.052,w,.05);
  slab(0xb4b0a4,K.stone,u,y-.062,offset+.071,w+.125,.081,.215);
  if(bars){
   const b=Math.ceil(w/.161);
   for(let i=0;i<b;i++)pane(0x585958,K.metal,u+w*((i+.5)/b-.5),y,offset+.171,.026,h);
   pane(0x505356,K.metal,u,y+h*.389,offset+.183,w,.052)
  }
 }
 function condenser(u,y,o=.06){
  slab(0x888881,K.frame,u,y-.058,o+.15,.932,.064,.438);
  slab(0xd5d2c4,K.metal,u,y,o+.166,.893,.578,.323);
  pane(0xcccabe,K.fan,u,y+.015,o+.337,.867,.55)
 }
 return {point,slab,pane,label,window,condenser}
}

// Thin parapets catch the sun in the overview. Keep the centre of each
// flat roof clear; roof equipment that cannot be seen in the walks is omitted.
export function roofEdge(s,{l,n,r,s:b},base){
 const {box,K}=s,x=(l+r)/2,z=(n+b)/2;
 const c=0xb9b3a7;
 for(const side of [-1,1]){
  const u=x+side*((r-l)/2-.031),v=z+side*((b-n)/2-.031);
  box(c,K.stone,u,base,z,.184,.421,b-n+.115);
  box(c,K.stone,x,base,v,r-l-.236,.421,.184);
  box(0x888785,K.zinc,u,base+.417,z,.235,.046,b-n+.187);
  box(0x888785,K.zinc,x,base+.417,v,r-l-.308,.046,.235)
 }
}
