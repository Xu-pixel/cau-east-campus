import {encode} from 'uqr';
import {shield,wordmark} from './cauMarks.mjs';
import {clock,months,weathers} from './daylight.mjs';

const sans='"PingFang SC","Microsoft YaHei",sans-serif';
const serif='"Songti SC","STSong","SimSun",serif';
const options={
 paper:{paper:'#fffaf0',ink:'#104f41',soft:'#49635b',stamp:'#af5239'},
 ink:{paper:'#123e38',ink:'#fff7e6',soft:'#c6ded2',stamp:'#f2b978'}
};
const emblem=new Path2D(shield),script=new Path2D(wordmark);
function crest(ctx,x,y){
 ctx.save();ctx.translate(x,y);ctx.scale(.0054,.0054);ctx.fill(emblem);ctx.restore();
 ctx.save();ctx.translate(x+52,y+4);ctx.scale(.019,.019);ctx.fill(script);ctx.restore()
}

function postmark(ctx,x,y,ink,season,time){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.155);
 ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=2.6;
 for(const r of [70,62]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
 ctx.lineWidth=1.8;
 ctx.beginPath();ctx.moveTo(-60,-19);ctx.lineTo(60,-19);ctx.moveTo(-60,19);ctx.lineTo(60,19);ctx.stroke();
 ctx.textAlign='center';
 ctx.font='bold 20px '+sans;ctx.fillText('北 京',0,-29);
 ctx.font='bold 26px monospace';ctx.fillText(time,0,9);
 ctx.font='bold 19px '+serif;ctx.fillText(season,0,46);
 for(let j=-1;j<=1;j++){
  const dy=j*15;
  ctx.beginPath();ctx.moveTo(-174,dy-12);
  ctx.bezierCurveTo(-141,dy+9,-115,dy-23,-77,dy-2);
  ctx.stroke()
 }
 ctx.restore()
}

// Integer module size and a four-module quiet zone survive PNG export and
// moderate resizing. The code always stays dark on white on both stocks.
function drawCode(ctx,url,x,y,space){
 const {data,size}=encode(url,{ecc:'M',border:4});
 const unit=Math.floor(space/size);
 if(!unit)throw Error('画布太小，无法排入二维码');
 const edge=size*unit;
 const l=Math.round(x-edge*.5),t=Math.round(y-edge*.5);
 ctx.fillStyle='#fff';ctx.fillRect(l,t,edge,edge);
 ctx.fillStyle='#103d34';
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(data[i][j])ctx.fillRect(l+j*unit,t+i*unit,unit,unit)
}

// The map can be opened and exported before either renderer is imported.
// Preserve its projected line widths and label layout at 2.5x resolution.
export function printRoute({route,url,theme='paper',note=''}){
 const canvas=document.createElement('canvas');
 const {from,to,summary,height,draw}=route;
 const colors=options[theme],base=230+height;
 canvas.width=1200;canvas.height=base+292;
 const g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('当前设备无法绘制路线图');
 g.fillStyle=colors.paper;g.fillRect(0,0,canvas.width,canvas.height);
 g.fillStyle=colors.ink;crest(g,44,37);
 g.font='600 27px '+sans;
 g.textAlign='right';g.fillText('东校区   /   步行路线',1154,75);
 g.fillStyle=colors.soft;g.globalAlpha=.35;g.fillRect(43,111,1112,2);g.globalAlpha=1;
 g.textAlign='left';
 const origin=theme==='ink'?'#94e3bf':'#096747',dest=theme==='ink'?'#ffa58b':'#ac4830';
 const endPoint=(label,x,color)=>{
  g.strokeStyle=color;g.lineWidth=7;g.beginPath();g.arc(x+13,171,11,0,2*Math.PI);g.stroke();
  g.font='bold 54px '+serif;g.fillStyle=colors.ink;g.fillText(label,x+44,189,436);
  return x+44+Math.min(436,g.measureText(label).width)
 };
 const at=endPoint(from,47,origin);
 g.strokeStyle=colors.ink;g.lineWidth=4.5;g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(at+34,171);g.lineTo(at+97,171);
 g.moveTo(at+79,154);g.lineTo(at+97,171);g.lineTo(at+79,188);g.stroke();
 endPoint(to,at+133,dest);
 g.save();g.beginPath();g.roundRect(40,230,1120,height,26);g.clip();
 draw(g,40,230);g.restore();
 g.fillStyle=colors.ink;g.font='bold 44px '+sans;g.fillText(summary,49,base+76,824);
 g.fillStyle=colors.soft;g.font='29px '+sans;
 if(note)g.fillText(note,49,base+143,829);
 else{
  for(const [x,color,label] of [[49,'#128259','步行路线'],[282,'#476453','校界'],[449,'#a46033','家属区分界']]){
   g.fillStyle=colors.soft;g.fillText(label,x+65,base+143);
   g.fillStyle='#fffdf1';g.fillRect(x,base+126,48,12);g.fillStyle=color;g.fillRect(x,base+128,48,8)
  }
 }
 g.fillStyle=colors.soft;g.font='26px '+sans;
 g.fillText('路线与用时根据校园模型估算，实际通行请以现场指引为准。',49,base+212,852);
 drawCode(g,url,1044,base+131,220);
 g.fillStyle=colors.soft;g.textAlign='center';g.font='23px '+sans;g.fillText('扫码查看地图',1044,base+266);
 return canvas
}

// Read only the finished, HUD-free GPU frame. Keep scratch memory bounded on
// phones, even for tall screens. Photograph and frame use independent scales.
export function printCard(photo,{calendar,mode,label,url,theme='paper',note=''}){
 const {naturalWidth:w,naturalHeight:h}=photo;
 const canvas=document.createElement('canvas');
 const width=Math.round(Math.min(1920,Math.max(1080,w*1.06),Math.sqrt(3300000/(h/w+.24)),3450*w/h));
 const scale=width/1200,margin=Math.round(29*scale),imageWidth=width-margin*2;
 const imageHeight=Math.round(imageWidth*h/w);
 const portrait=h>w,footer=Math.round((portrait?300:234)*scale);
 canvas.width=width;canvas.height=margin+imageHeight+footer;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('当前设备无法合成明信片');
 const colors=options[theme];
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.fillStyle=colors.paper;ctx.fillRect(0,0,width,canvas.height);
 ctx.drawImage(photo,margin,margin,imageWidth,imageHeight);
 const base=margin+imageHeight;
 const [season,time,weather]=calendar;
 ctx.save();ctx.translate(0,base);ctx.scale(scale,scale);
 ctx.fillStyle=colors.ink;crest(ctx,40,29);
 ctx.fillStyle=colors.soft;
 ctx.font='500 19px '+sans;ctx.fillText('东校区  /  EAST CAMPUS',307,66);
 ctx.fillStyle=colors.ink;
 const point=portrait?62:52;
 const title=label.replace(/^\d\d\s/,'').trim()||'东校区';
 const fit=(start,end,text,space,family)=>{
  let size=start;
  do{ctx.font='bold '+size+'px '+family;size--}while(ctx.measureText(text).width>space&&size>=end)
 };
 fit(point,31,title,716,serif);ctx.fillText(title,38,portrait?158:146,716);
 ctx.fillStyle=colors.soft;
 const sky=months[season]+'  ·  '+(mode===2?'白模':weathers[weather])+'  ·  '+clock(time);
 ctx.font=(portrait?'31px ':'23px ')+sans;
 ctx.fillText(sky,40,portrait?(note?215:237):196);
 if(note){
  const start=40+ctx.measureText(sky).width+28;
  if(portrait)ctx.fillText(note,40,265,783);
  else ctx.fillText('｜  '+note,start,196,773-start)
 }
 postmark(ctx,portrait?871:908,portrait?143:113,colors.stamp,months[season],clock(time));
 ctx.restore();
 const qrX=(portrait?1060:1087)*scale;
 drawCode(ctx,url,qrX,base+(portrait?134:106)*scale,(portrait?214:174)*scale);
 ctx.fillStyle=colors.soft;ctx.font=Math.round(scale*(portrait?23:17))+'px '+sans;ctx.textAlign='center';
 ctx.fillText('扫码看校园',qrX,base+(portrait?273:211)*scale);
 return canvas
}
