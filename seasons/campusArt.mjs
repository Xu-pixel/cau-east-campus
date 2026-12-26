// A small, self-contained travel print of the five-bay old gate. This is
// painted once, independently of Three, while the campus is being prepared.
export function paintCampus(canvas,night=false){
 const c=canvas.getContext('2d',{alpha:false});
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 canvas.parentElement.style.setProperty('--poster-title',Math.min(w*.084,h*.09)+'px');
 canvas.parentElement.classList.toggle('a-short',h<235);
 const ratio=Math.min(1.75,devicePixelRatio,2100/w,1900/h);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const s=Math.min(w/1120,h/970);
 c.setTransform(s*ratio,0,0,s*ratio,canvas.width/2,canvas.height*.74);
 const l=-w/s/2,r=-l,t=-h/s*.74,b=h/s*.26;
 let seed=1905;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const choose=a=>a[Math.floor(random()*a.length)];
 const {PI,cos,sin}=Math;
 function gradient(y,u,...colors){
  const g=c.createLinearGradient(0,y,0,u);
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
 }
 function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function path(color,d,width=0){
  const p=typeof d==='string'?new Path2D(d):d;
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
 }
 function line(color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.stroke()
 }
 function oval(color,x,y,a,d=a,tilt=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,d,tilt,0,PI*2);c.fill()
 }
 function local(x,y,k,draw){
  c.save();c.translate(x,y);c.scale(k,k);draw();c.restore()
 }
 function cloud(x,y,k){
  local(x,y,k,()=>{
   path('#fffbedc9','M-211 0 Q-172 -10 -144 -8 Q-130 -36 -107 -26 C-110 -75 -58 -82 -43 -72 Q-7 -135 40 -106 Q86 -92 81 -57 Q118 -64 136 -32 Q173 -37 182 -16 L274 0Z');
   path('#feeacaaa','M-197 1 Q-88 -16 -34 -15 L-9 -41 Q56 -55 77 -25 Q126 -32 149 -9 L265 1Z')
  })
 }
 function glow(x,y,rx,ry,color){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const wash=c.createRadialGradient(0,0,0,0,0,1);
  wash.addColorStop(0,color);wash.addColorStop(1,color.slice(0,7)+'00');
  rect(wash,-1,-1,2,2);c.restore()
 }
 // Keep the same branches and buildings when switching between prints.
 if(night){
  const saved=seed;
  rect(gradient(t,0,'#0e203d','#24466a','#846783','#ffb77e'),l,t,r-l,b-t);
  for(let j=0;j<132;j++){
   const x=l+random()*(r-l),y=t+random()*(-270-t);
   oval('#fff4cbcc',x,y,.6+random()*1.5);
   if(j%16===0)local(x,y,.6+random(),()=>path('#ffedb3','M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z'))
  }
  glow(176,-338,97,90,'#ffdf9655');
  local(176,-338,.92,()=>path('#fff4ca','M9 -34A35 35 0 1 0 33 12A32 32 0 0 1 9 -34'));
  seed=saved
 }else{
  rect(gradient(t,0,'#68b4c3','#a8d9d7','#f8efd2','#ffe5aa'),l,t,r-l,b-t);
  oval('#fff7cfaa',312,-309,91);oval('#fff9d8',312,-309,73);
  cloud(-389,-363,1.04);cloud(466,-236,1.23);cloud(257,-265,.67);cloud(-240,-278,.88)
 }
 for(let i=0;i<20;i++){
  const x=l+random()*(r-l),y=-229-random()*365;
  oval(night?'#f7caad26':'#fff9df6e',x,y,8+random()*93,.42+random()*1.1,-.053)
 }
 for(const [x,y,k] of [[162,-431,.93],[196,-413,.64],[225,-455,.75],[-246,-332,.56],[-278,-356,.83]]){
  if(!night)local(x,y,k,()=>path('#406f76','M-20 -4 Q-4 -5 1 3 Q5 -10 23 -9 Q6 -6 1 8 Q-5 0 -20 -4'))
 }
 function block(x,y,w,col,detail){
  rect(night?'#354965':col,x,y,w,-y);rect(night?'#bf9486':'#f6e5bf',x-3,y-6,w+6,7);
  rect('#729e9940',x+w-22,y,22,-y);
  for(let v=y+14;v<-8;v+=26){
   for(let u=x+7;u<x+w-24;u+=16){
    rect(night?((u*7+Math.round(v)*13)%11+11)%11<5?'#ffd991':'#263c58':detail,u,v,9,15);
    rect('#ffeec688',u,v,9,3)
   }
   rect('#edecd65c',x,v+16,w,3)
  }
 }
 for(let x=l-80;x<r;x+=110)block(x,-130-random()*88,104,'#9ebdb4','#79a5a0');
 block(-347,-279,151,'#d8c0a0','#84948e');block(146,-276,170,'#e1c198','#899f91');
 block(-112,-208,167,'#e2c4a0','#72a098');
 function grove(x,y,k,colors,amount=48){
  for(let i=0;i<amount;i++){
   const a=random()*PI*2,d=Math.sqrt(random())*k;
   const u=x+cos(a)*d,v=y+sin(a)*d*.81;
   const idx=Math.min(3,Math.max(0,Math.floor(1.95+(y-v)/k*1.8+random()*.76)));
   const sz=k*(.085+random()*.22);
   oval(colors[idx],u,v,sz,sz*(.53+random()*.57),a);
   if(i%2===1)for(let j=0;j<7;j++)oval(colors[3],u+sz*(random()*2-1),v-sz*random(),1.7+random()*3,.8+random()*1.6,random()*2.2-1.1)
  }
 }
 const olive=night?['#102747','#10344a','#1b514f','#427464']:['#366d57','#4d8a63','#82ad61','#c5d977'];
 const pine=night?['#0c1c33','#0e2842','#163e4d','#256366']:['#154e49','#236754','#418355','#78a550'];
 const mint=night?['#12304a','#1d5058','#35675c','#719063']:['#578966','#84a964','#acc967','#efe194'];
 for(let x=l;x<r+68;x+=68){
  const h=-107-random()*71;
  rect('#496e56',x,h,5,-h);grove(x,h,63+random()*30,choose([olive,mint]))
 }
 rect(night?'#133a46':gradient(-82,0,'#607b46','#264f42'),l,-64,r-l,87);
 rect(night?'#204c54':'#96a864',-240,-43,480,46);
 for(let x=-250;x<=250;x+=46)grove(x,-62,36,olive,20);
 // Long perspective paving and the avenue behind the central opening.
 path('#e8cf96','M-22 -51H22 L121 0H-121Z');
 rect(night?gradient(-4,b,'#af7462','#555573','#1b3451'):gradient(-4,b,'#f9d996','#edd299','#c9b890'),l,-4,r-l,b+10);
 for(let j=0;j<=18;j++){
  const y=3+Math.pow(j,1.55)*3.44;
  line('#806e5633',1.1,l,y,r,y)
 }
 for(let x=-2800;x<2900;x+=169)line('#92774733',1,x*.21,0,x,b);
 rect('#5b715f',l,0,r-l,4);
 for(let x=l;x<r;x+=14){
  if(x>-370&&x<370)continue;
  rect('#4f7868',x,-97,3,91);rect('#5d745b',x,-87,14,3);rect('#8c775b',x,-36,14,36)
 }
 // Recessed bays, wooden lattice windows, painted beams and gold trim.
 for(const x of [-386,221]){
  rect('#c68d62',x,-168,165,165);rect('#ffdfa1',x+5,-136,148,114);
  path('#e5bf88','M'+x+' -142h166v34l-166 53z');
  rect('#895139',x,-36,165,31);
  rect('#713b32',x+22,-124,117,78);
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
   const colors=night?['#ffb147','#ffdc85','#fff2c6','#ffcb6d']:['#738b77','#8faba1','#c9c78b','#b0b799'];
   rect(colors[Math.floor((i+j)/4)],x+27+i*12,-119+14*j,9.3,11)
  }
  rect('#e9bc84',x+15,-45,130,6)
 }
 for(const x of [-203,91]){
  rect('#345d54',x,-76,112,4);
  rect('#365754',x,-22,112,4);
  for(let j=0;j<11;j++)rect('#345d54',x+j*11,-78,2,69)
 }
 for(const x of [-360,-205,-69,69,205,360])rect('#8c3226',x-6,-163,13,159);
 for(let j=0;j<5;j++){
  const x=-387+j*155;
  rect('#205454',x,-189,155,37);rect('#bd9049',x+4,-183,147,25);rect('#295956',x+6,-181,143,21);
  path('#b55534','M'+(x+26)+' -171l11 -7h82l11 7 -11 7h-82Z');
  for(let i=0;i<3;i++){
   line('#f0c36b',1.5,x+13+7*i,-178,x+18+7*i,-171,x+13+7*i,-164);
   line('#f0c36b',1.5,x+142-7*i,-178,x+137-7*i,-171,x+142-7*i,-164)
  }
  oval('#edc780',x+77,-171,12,4)
 }
 for(const x of [-387,-232,-77,78,233,388]){
  rect('#9f3528',x-10,-183,20,183);rect('#cf5030',x-7,-160,13,154);rect('#e26e3d',x+1,-138,5,122);
  rect('#814836',x-10,-161,20,17);
  for(let k=0;k<3;k++){rect('#2f6e5e',x-23+5*k,-161+7*k,46-k*10,7);rect('#dc9951',x-20+5*k,-160+7*k,40-k*10,1.8)}
  rect('#ac865f',x-13,-13,26,14);rect('#efcf91',x-14,-13,28,4)
 }
 rect('#815d43',-399,-211,798,21);rect('#36514c',-405,-205,810,12);
 for(let x=-400;x<401;x+=10)rect('#d2a969',x,-201,5,6);
 path('#3c5555','M-446 -226 Q-407 -215 -380 -246 L380 -246 Q410 -215 446 -226 L421 -201 Q0 -189 -421 -201Z');
 path('#477776','M-423 -215 Q-397 -225 -380 -244 H380 Q392 -225 423 -215 Q0 -205 -423 -215Z');
 for(let x=-408;x<=408;x+=8){
  const y=-204-11*Math.pow(x/415,4);
  line('#2a494b',4,x*.927,-244,x,y);
  line('#73948a',2,x*.927+1.8,-243,x+1.8,y-4);
  oval('#c6a867',x,y,3.245,2.86)
 }
 path('#334849','M-391 -253 Q-355 -247 -300 -248 H300 Q355 -247 391 -253 L379 -239H-379Z');
 rect('#d9af6a',-374,-249,748,2.3);
 for(const x of [-379,379]){oval('#355352',x,-251,9,7);oval('#c4a460',x,-253,3)}
 for(const x of [-40,40]){
  rect('#566655',x-5,-44,10,46);rect('#c2b081',x-3,-42,8,40);rect('#254a4b',x-5,-45,10,6)
 }
 if(night){
  path('#111e387d','M-446 -226L-380 -246H380L446 -226L421 -201H-421Z');
  path('#ffcf83','M-420 -201Q0 -190 420 -201L420 -198Q0 -187 -420 -198Z');
  for(const x of [-294,-152,-51,51,152,294]){
   glow(x,19,105,33,'#ffce74a6');
   glow(x*1.17,99,43,141,'#ffb56151');
   for(let j=0;j<7;j++){
    const y=20+j*6+j*j*1.6;
    oval('#ffdd8947',x*(1+y*.0017)+Math.sin(j*5)*6,y,10+j*1.6,1.3)
   }
   if(Math.abs(x)>200){glow(x,-84,117,81,'#ffa44966');continue}
   line('#db9962',2,x,-152,x,-97);
   glow(x,-116,78,73,'#ffac487e');
   oval('#b83127',x,-117,19,18);oval('#fb6532',x,-117,16,18);oval('#ffa73e',x,-117,11,18);
   oval('#ffdb72',x,-117,5,16);
   for(const y of [-137,-101])rect('#ffd472',x-9,y,18,4);
   line('#ffcb72',2,x,-98,x,-90);line('#eb5630',5,x,-92,x,-78)
  }
 }
 // Foreground canopies frame the artwork without covering the title.
 function tree(x,y,k,flip,palette){
  c.save();c.translate(x,y);c.scale(k*flip,k);
  path('#354941','M-49 5 Q-23 -24 -26 -129 C-25 -231 -60 -314 -105 -487 L-80 -492 L-9 -286 Q-14 -378 36 -628 L55 -615 L18 -307 Q72 -383 128 -393 L132 -387 Q23 -315 16 -206 Q-1 -53 36 2Z');
  path('#916948','M-23 -1 Q-10 -74 -17 -151 L-37 -299 L-9 -238 Q-9 -114 -3 -40 L12 4Z');
  path('#bd8a55','M23 -3 L7 -31 L1 -120 L11 -183 L8 -57Z');
  for(const [u,v,a,d] of [[-12,-208,116,-318],[6,-259,64,-461],[-40,-339,48,-528],[0,-373,162,-529],[-17,-384,-82,-564]]){
   line('#3e4f42',7,u,v,u+(a-u)*.46,d+44,a,d);
   line('#44503b',3,(a+u)/2,d+45,a-12,d-23,a-14,d-89)
  }
  for(let j=0;j<16;j++){
   const u=-219+random()*336,v=-280-random()*407;
   const radius=86+random()*63;
   const distance=266+(radius*k)*.95;
   const push=Math.max(0,distance-Math.abs(x+k*flip*u))*Math.min(1,Math.max(0,(-v*k-180)/130));
   grove(u-push/k,v,radius,palette,54)
  }
  c.restore()
 }
 for(let x=l;x< -428;x+=130)tree(x-4,4,.8+random()*.24,1,olive);
 for(let x=r;x>438;x-=137)tree(x,10,.94+random()*.1,-1,pine);
 tree(-353,18,.83,1,mint);tree(354,18,.925,-1,olive);
 for(const [x,k] of [[l+15,1],[r-30,-1]]){
  for(let i=0;i<5;i++)grove(x+k*(i*25-20),-34+random()*48,58,pine);
  for(let i=0;i<12;i++)grove(x+k*(i*43-12),t+random()*60,113,pine,40)
 }
 path('#69715b62','M'+l+' 20 L-175 39L-413 53 L-167 87L-205 105L111 147L-391 148L-164 299H'+l+'Z');
 for(let i=0;i<195;i++){
  const x=l+random()*(r-l),y=random()*b;
  if(Math.abs(x)<200&&random()>.17)continue;
  oval(choose(night?['#ffdea83d','#f5c88240','#354563','#385174','#ffcb8245']:['#ffedaf','#e7b158','#837d4d52','#7988596e','#f9dd8d']),x,y,random()*9+1,random()*3+.4,random()-.55)
 }
 // The commemorative bicycle on its kickstand.
 local(-60,104,1.28,()=>{
  c.lineCap='round';c.lineJoin='round';
  oval('#66584944',76,6,149,8,.026);
  oval('#5246353a',37,4,141,3,.032);
  for(const x of [-71,66]){
   for(let j=0;j<18;j++){
    const a=j*PI/9;line('#59645c',.73,x,-40,x+39*cos(a),-40+39*sin(a))
   }
   const p=new Path2D();p.arc(x,-40,40,0,PI*2);
   path('#283d3e',p,5.1);
   const rim=new Path2D();rim.arc(x,-40,36.9,0,PI*2);path('#ed91a5',rim,2.75);
   const guard=new Path2D();guard.arc(x,-40,45,PI*1.07,PI*1.91);path('#f2a1b4',guard,5);
   line('#d78292',2.2,x-41,-57,x,-40,x+42,-55);oval('#424d4b',x,-40,4)
  }
  line('#e4809c',6,-71,-40,-31,-80,-10,-26,46,-91,66,-40);
  line('#f5a9bd',10,-13,-28,45,-90);
  line('#fff1e0',3.9,6,-48,28,-72);
  line('#fff3e2',6,66,-40,38,-117);
  line('#434949',6,-33,-81,-41,-101);
  line('#2a4242',9,-51,-104,-34,-103,-25,-105);
  line('#fff4de',15,-71,-37,-12,-30);
  oval('#f19bb4',-12,-30,11);oval('#ffcee0',-12,-30,8);
  line('#263f40',2.3,-12,-30,-2,-17,5,-17);
  line('#303f3d',3,-13,-32,0,1);
  line('#253f40',4,37,-115,45,-130,31,-132,27,-129);
  path('#435451','M26 -130 Q56 -115 46 -77',1.3);
  path('#f293a5','M49 -110H98L93 -84H56Z');
  for(let j=0;j<3;j++)for(let u=0;u<5;u++)rect('#ffe3bf',58+7*u,-104+6*j,5,4);
  line('#ffbfd0',4,49,-110,98,-110);line('#ad483c',3.55,57,-109,92,-109);
  for(let a=60;a<91;a+=3)rect('#ffd992',a,-110,1,2)
 });
 for(let i=0;i<42;i++){
  const x=l+random()*(r-l),y=t+random()*(b-t);
  if(Math.abs(x)<270&&y<-255)continue;
  if(night){glow(x,y,10,10,'#ffe26b80');oval('#ffe593',x,y,1.9)}
  else oval(choose(['#fbdd86','#e7ba51','#eeac39','#eff095']),x,y,random()*8+2,2.18,random()*PI)
 }
 // Sparse paper flecks are part of the drawing, not a full-screen filter.
 for(let i=0;i<18000;i++)rect(i%2?'#fff9d629':'#0e403417',l+random()*(r-l),t+random()*(b-t),.8+random(),.86)
}
