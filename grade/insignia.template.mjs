// CAU VI A1-1.01. Original Bezier contours tessellated in local coordinates.
// Each pair is a position on the stone, normalised to [0,62000].
import {xy,triangles} from './generated/insignia.mjs';
function decode(data){
 if(typeof data!=='string')return new Uint16Array(data.slice().buffer);
 const s=atob(data),buf=new Uint16Array(s.length/2);
 for(let i=0;i<buf.length;i++)buf[i]=s.charCodeAt(2*i)|(s.charCodeAt(2*i+1)<<8);
 return buf
}
export function insignia({group,face,flat,sign,rect,K}){
 const x=.625,z=-1.75,w=7.58,h=w*1.24996413;
 group('07 广场/校徽广场 · 中轴镶嵌',false);
  // Pale field and a pair of mixed-granite borders. Keep the drain covers outside the square.
 rect(0xcfc9bc,K.tile,x-6.45,x+6.45,.021,-7.78,4.25);
 rect(0xabaeab,K.tile,x-6.45,x+6.45,.025,4.25,5.97);
 rect(0xb4b8b7,K.tile,x-6.45,x+6.45,.025,-9.51,-7.78);
 const xy16=decode(xy),idx=decode(triangles),vertices=[];
 for(let j=0;j<xy16.length;j+=2)vertices.push([x+w*(xy16[j]/62000-.5),.030,z+h*(.5-xy16[j+1]/62000)]);
 for(let j=0;j<idx.length;j+=3){
  const a=vertices[idx[j]],b=vertices[idx[j+1]],c=vertices[idx[j+2]];
  const v=.5+(z-(a[2]+b[2]+c[2])/3)/h,u=Math.abs((a[0]+b[0]+c[0])/3-x)/w;
  const silver=(v>.751&&v<.953&&u<.463)||(v>.323&&v<.415&&u<.145);
  face(silver?0x48453e:0x989389,K.inlay,a,b,c,null,[0,1,0])
 }
}
