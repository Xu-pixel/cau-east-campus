// Build the detail maps from vector paths and seeded material layers. No
// street photography, movie frames, extra downloads or embedded image bytes.
// Slots 69..91 occupy the top 3072 pixels. The lower quarter
// holds the illuminated sign independently of the periodic material layers.
// Long upright signs are rotated in storage so their glyphs have 512 rows.
function drawSurface(g,id){
 let seed=id*75583;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const ring=(c,x,y,r,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()};
 function text(c,s,x,y,size,max=1000,weight=600,font='sans-serif'){
  g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
  g.font=weight+' '+size+'px '+font;
  g.fillText(s,x,y,max)
 }
 function vertical(c,s,x,y,h,size){
  Array.from(s).forEach((v,i)=>text(c,v,x,y+h*(i+.5)/s.length,size,size*1.28,700,'serif'))
 }
 function path(c,p,w){
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 const colors=['896b61','9c9287','495660','5d6267','d5d6d5','804a32','b94c3e','c75849',
  '5b6562','005691','768698','e5e9ef','674629','a09b92','856144','51453b',
  'cacac2','e5dfcc','15558f','716b68','8a4941','656567','b1ada5','180e10'];
 rect('#'+colors[id-69],0,0,1024,512);
 if([75,76,77,78,87].includes(id)){g.translate(0,512);g.rotate(-Math.PI/2)}
 function flecks(n,size){
  for(let j=0;j<n;j++)rect(j%3?'#211a1723':'#ffffef43',r()*1024,r()*512,r()*size+.7,r()*size+.6)
 }
 if(id===69||id===70||id===89){
  const h=id===70?170.67:64,w=id===70?256:id===69?128:114;
  for(let y=0;y<512;y+=h)for(let x=-w;x<1024;x+=w){
   const a=x+(id===89&&y/h%2?w*.5:0);
   rect(r()>.5?'#210f0b12':'#f6d3b514',a,y,w,h);
   if(id===70){
    rect('#463d36',a,y+2,w,6);rect('#514736',a,y,4,h);
    rect('#e5d7b4',a+3,y+9,w-4,3);
    for(let j=0;j<385;j++)rect(j%2?'#30251829':'#ffecc338',a+r()*w,y+r()*h,4+r()*12,1+r()*3)
   }
  }
  flecks(13500,2)
 }else if(id===71||id===72){
  for(let x=0;x<1024;x+=3){
   const v=(id===71?62:44)+12*Math.sin(.087*x+Math.sin(.028*x))+6*Math.sin(x*.183);
   rect('rgb('+v+','+(v+7)+','+(v+13)+')',x,0,3,512)
  }
  if(id===72)for(let y=0;y<512;y+=18){rect('#141b2475',0,y,1024,3);rect('#cfd0cc33',0,y+3,1024,2)}
 }else if(id===73||id===85){
  rect('#c6c6c2',0,0,1024,512);
  for(const x of [36,988])for(const y of [34,478]){disc('#858387',x,y,7);disc('#464244',x-1,y-1,4)}
  if(id===85){
   for(let y=34;y<480;y+=28)for(let x=69;x<963;x+=22){
    disc('#ebebe6',x,y+2,6.8);disc('#3f4144',x,y,6.7)
   }
  }else{
   g.save();g.translate(386,256);g.scale(1.36,1);
   disc('#303539',0,0,231);
   for(let j=0;j<5;j++){
    g.rotate(Math.PI*.4);g.beginPath();g.moveTo(-30,-15);
    g.bezierCurveTo(-42,-169,59,-261,138,-138);
    g.bezierCurveTo(62,-127,119,14,19,26);g.fillStyle='#74787b';g.fill()
   }
   for(let i=0;i<23;i++){g.rotate(Math.PI/12);rect('#838589',-1,40,2,184)}
   for(let t=47;t<=232;t+=9)ring('#a8a9a8',0,0,t,t>220?4:2);
   disc('#949597',0,0,43);ring('#66686a',0,0,41,2);g.restore();
   for(let y=156;y<432;y+=9)rect('#74777b',770,y,158,3);
   rect('#176783',780,64,151,40)
  }
 }else if(id===74){
  const patina=g.createLinearGradient(0,0,0,512);
  for(const [k,c] of [[0,'#7e4330'],[.4,'#91604a'],[.83,'#744434'],[1,'#522b24']])patina.addColorStop(k,c);
  rect(patina,0,0,1024,512);flecks(24000,2);
  for(let i=0;i<1500;i++)rect(i%2?'#fa9b7508':'#33120b0a',r()*1024,0,r()*4,r()**3*510);
  const cols=['齐民要术','农桑辑要','农书','农政全书','天工开物','授时通考','耕织图','氾胜之书','四民月令','陈旉农书','农桑衣食撮要','王祯农书','农学丛书','种艺必用','农圃便览'];
  for(let j=0;j<cols.length;j++){
   const c=cols[j],x=70+j*63;
   vertical('#c48e62',c,x+2,56,53*c.length,45);
   vertical('#291c18',c,x,51,53*c.length,45)
  }
 }else if(id===75||id===76){
  let grad=g.createLinearGradient(0,0,0,1024);
  grad.addColorStop(0,'#8b1720');grad.addColorStop(.19,'#d07952');grad.addColorStop(.76,'#ffe4be');grad.addColorStop(1,'#db9061');
  rect(grad,0,0,512,1024);
  const texts=id===75?['加快建成中国特色','农业特色世界一流大学']:['高举伟大旗帜','矢志强农报国'];
  text('#fff7df','中国农业大学',256,63,56,418,700,'serif');
  text('#fff1d1','CHINA AGRICULTURAL UNIVERSITY',256,107,19,428);
  for(const j of [0,1]){
   const c=texts[j],x=323-133*j,y=486-31*c.length;
   vertical('#ffebc9',c,x+2,y+2,62*c.length,59);vertical('#84161c',c,x,y,62*c.length,59)
  }
  for(let x=30;x<496;x+=48)rect('#b25e40',x,859,24,59);
  path('#b65f44',[[0,845],[235,799],[512,829],[512,862],[0,867]]);
  rect('#901926',0,913,512,112);text('#ffdfad','解民生之多艰   育天下之英才',256,967,31,435)
 }else if(id===77){
  rect('#444c50',0,0,512,1024);rect('#bd9158',0,0,91,1024);rect('#d1cfb7',116,38,371,468);
  text('#253c3d','东校区校园平面图',298,72,23,326);
  // Simplified line drawing of the supplied east campus plan. Coordinates
  // follow the plan's paper frame. The printed sign has no extra texture.
  g.save();g.translate(127,90);g.scale(.338,.317);
  rect('#dddfd3',0,0,1028,950);
  path('#99b0a1',[[164,732],[164,492],[394,492],[394,78],[634,55],[1012,617],[884,817],[268,855],[268,732]]);
  path('#78a8b3',[[687,0],[724,147],[1030,536]],25);
  for(const z of [204,285,370,418,489,631,701,823])rect('#f1eed8',z<400?398:191,z,z<400?328:681,9);
  for(const [x,z,h] of [[399,107,717],[491,149,681],[589,161,673],[755,427,382],[279,494,322]])rect('#f1eed8',x,z,11,h);
  path('#d4dece',[[646,62],[889,425],[977,559]],22);
  for(const [x,y,w,h] of [[407,97,115,32],[529,104,84,30],[410,162,50,114],[469,177,45,46],[478,249,45,50],[502,347,66,19],[423,397,147,22],[424,446,148,26],[650,458,91,43],[641,514,99,102],[617,231,87,101],[430,561,144,34],[433,664,103,23],[326,547,66,32],[294,661,115,31],[350,742,129,32],[662,778,131,36],[906,575,55,79],[573,152,80,28],[727,338,68,71]]){
   rect('#556f70',x+4,y+5,w,h);rect('#edf0dc',x,y,w,h)
  }
  rect('#8c9e82',769,443,102,168);rect('#a6b496',785,466,71,123);
  for(let j=0;j<4;j++)rect('#658e89',664+43*j,657,37,67);
  for(const [i,[x,y]] of [[420,815],[565,774],[682,761],[736,747],[551,671],[568,616],[649,381],[355,846],[454,316],[508,798],[725,263],[447,637],[347,649],[567,550]].entries()){
   disc('#53645b',x,y,14);text('#fff',String(i+1),x,y+1,17,24)
  }
  disc('#a43625',635,484,14);ring('#fff4de',635,484,17,4);
  g.restore();
  for(const [i,s] of ['主楼      新图书馆     第三教学楼','工学院    信电学院     水利与土木工程学院','体育馆    运动场       学生公寓'].entries())text('#304647',s,303,407+32*i,16,338);
  for(const [i,line] of [['↑','三号学生公寓','Student Dormitory No. 3'],['↖','新图书馆       工学院','New Library         College of Engineering'],['←','第三教学楼      西门','Teaching Building No. 3         West Gate'],['↓','奥运场馆     一号学生公寓','Olympic Gymnasium       Dormitory No. 1']].entries()){
   const y=563+i*112;
   text('#fff7db',line[0],47,y+12,56,64);text('#f4ecdc',line[1],300,y,28,342,500);
   text('#cac6b8',line[2],300,y+32,15,347,400);rect('#9da29e',116,y+64,369,1.9)
  }
 }else if(id===78||id===87){
  rect('#faf5e7',6,6,500,1012);rect('#145178',17,18,478,988);
  if(id===78){
   path('#eeb333',[[256,88],[462,574],[50,574]]);
   text('#1a2629','慢',256,405,184,205);text('#fff','减速慢行',256,778,104,440)
  }else{
   g.save();g.translate(256,222);g.scale(1,.86);ring('#102132',0,0,171,29);
   for(const d of [-1,1])path('#102132',[[-121,-121*d],[121,121*d]],30);g.restore();
   for(const [i,s] of ['应急通道','禁止停车','未经批准禁止放飞','航模、无人机'].entries())text('#fff',s,256,i<2?493+i*100:809+(i-2)*91,i<2?87:54,432)
  }
 }else if(id===79){
  for(let x=0;x<1024;x+=32){rect('#465469',x,0,4,512);rect('#a9b5c1',x+4,0,2,512)}
 }else if(id===86){
  g.save();g.scale(2,1);disc('#d3bda2',256,256,246);
  for(const radius of [239,202,180])ring('#302d2a',256,256,radius,9);
  for(let i=0;i<2;i++){
   const a=i?1:-1;
   path('#35322f',[[256,176],[256+a*128,147],[256+a*128,320],[256,355],[256,176]],14);
   for(let y=207;y<316;y+=29)path('#4c4540',[[256+a*18,y],[256+a*107,y-20]],7)
  }
  text('#4d3b2c','1905',256,396,32);g.restore()
 }else if(id===81||id===83){
  const leaves=id===81?['#372911','#62492b','#654025','#8a6842','#514522','#362c16']:['#785036','#b09362','#a46733','#613411','#5b4330','#845f39'];
  for(let i=0;i<8200;i++){
   const x=1024*r(),y=512*r(),a=r()*Math.PI,l=r()*15+5,u=l*Math.cos(a),v=l*Math.sin(a);
   path('#2c1b15aa',[[x-u,y+2-v],[x+v*.67,y+2-u*.67],[x+u,y+2+v],[x-v*.62,y+2+u*.62]]);
   path(leaves[i%6],[[x-u,y-v],[x+v*.67,y-u*.67],[x+u,y+v],[x-v*.62,y+u*.62]]);
   if(i%2)path('#d5c39d64',[[x-u,y-v],[x+u,y+v]],.9)
  }
 }else if(id===84){
  for(let j=0;j<5100;j++){
   const x=r()*1024,y=r()*512,w=2+r()*8,h=23+r()*134;
   path(j%2?'#221b1599':'#96857087',[[x,y-h],[x-w,y-h*.4],[x-2*w,y+h],[x+w,y+h*.05]])
  }
  flecks(9200,3)
 }else if(id===92){
  rect('#130e11',0,0,1024,512);
  g.shadowColor='#ff1b0b';g.shadowBlur=9;
  for(const [i,s] of ['勇担“国字号农大”使命','书写强农报国新篇章'].entries()){
   text('#ff4524',s,512,149+i*205,162,891,700,'serif')
  }
 }else{
  flecks(24800,id===80?4:2.8);
  if(id===80)for(let j=0;j<83;j++){
   const x=r()*1024,y=r()*512;
   for(let i=0;i<8;i++)disc(i%2?'#7f64468a':'#7b53373d',x+18*r(),y+20*r(),r()**3*18)
  }
 }
}

export function fieldTexture(T){
 const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=2048;
 const g=sheet.getContext('2d',{alpha:false});g.scale(.5,.5);
 for(let i=0;i<24;i++){
  g.save();g.translate(i%4*1024,Math.floor(i/4)*512);
  g.beginPath();g.rect(0,0,1024,512);g.clip();
  drawSurface(g,i+69);g.restore()
 }
 g.save();g.translate(0,3072);g.scale(4,2);drawSurface(g,92);g.restore();
 const t=new T.CanvasTexture(sheet);
 t.flipY=false;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;
 return t
}
