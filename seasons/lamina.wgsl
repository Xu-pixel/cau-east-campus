fn leafLight(p:vec3f,n0:vec3f,coords:vec2f,pigment:vec3f,root:vec4f,identity:vec2f,eye:vec3f,sun:vec3f,key:vec3f,sky:vec3f,look:vec4f,climate:vec4f,m1:mat4x4f,m2:mat4x4f,a:texture_2d<f32>,b:texture_2d<f32>,wind:vec4f)->vec4f {
 let view=normalize(eye-p);
 let range=length(eye-p);
 let n=normalize(n0);
 let fan=root.w>1.5&&root.w<3.5;
 let lobed=root.w>3.5&&root.w<7.5;
 let needle=root.w>7.5;
 let seed=identity.x;
 let phase=identity.y;
 let st=clamp(coords,vec2f(0.),vec2f(1.));
 let angle=dot(n,sun);
 let up=.53+.47*n.y;
 let height=clamp(dot(p-root.xyz,vec3f(.23,.53,.14))+.47,.03,1.);
 let vigor=clamp(.285*phase+.37*height+.98*(pigment.g-.23),.08,1.);
 let gene=.5+.5*sin(seed*2.51+phase*6.28);
 let shade=(.531+.653*vigor)*(.73+.45*gene);
 let fall=climate.x==2.;
 let stem=seed==0.;
 var base=mix(vec3f(.043,.092,.024),vec3f(.217,.328,.082),vigor*vigor);
 if(climate.x==0.){base*=vec3f(1.24,1.16,1.03);}
 if(needle){base=mix(vec3f(.015,.047,.028),vec3f(.082,.173,.076),vigor);}
 if(fall&&!needle){
  base=mix(vec3f(.338,.094,.006),vec3f(.94,.552,.043),.76*vigor+.24*gene);
  if(fan){base*=vec3f(1.,1.16,1.14);}
  else if(lobed){base*=vec3f(.88,.94,.84);}
  else{base=mix(base,vec3f(.17,.207,.028),.24+.29*(1.-vigor));}
 }
 // Radiating veins split toward the two lobes. A broadleaf carries side
 // veins and a waxier midrib. Suppress subpixel marks beyond close focus.
 let x=2.*st.x-1.;
 let az=atan2(x,max(.09,st.y));
 let ray=az*15.7+.27*sin(az*6.2+seed)+.28*st.y*sin(seed+az*2.2);
 let rachis=st.y*8.6-.23*abs(x)-x*x*1.29+.109*sin(st.y*8.2+seed);
 let stripe=select(select(rachis,az*4.57+.16*st.y,lobed),ray,fan);
 let width=fwidth(stripe);
 let footprint=max(fwidth(st.x),fwidth(st.y));
 if(stem&&range>wind.z*.935){discard;}
 let ribWidth=max(.083,1.45*footprint);
 let rib=(1.-smoothstep(.0,ribWidth,abs(x)))*(.083/ribWidth)*select(1.,.22,fan);
 let veins=(1.-smoothstep(.04,.165,abs(fract(stripe)-.5)))*(1.-smoothstep(.045,.43,width));
 let ridge=select(.0,cos(stripe*1.63+seed)*.081*(1.-smoothstep(.16,1.26,width)),fan);
 base*=shade*(.786+.273*st.y+.421*rib+.241*veins+ridge);
 // Resolve the second split only when a vein spans several pixels. Tiny
 // blemishes stay attached to the blade while its petiole moves in wind.
 if(!needle&&!stem&&footprint<.042){
  let split=select(.66*abs(x),smoothstep(.24,.89,st.y)*.49,fan);
  let veinlet=1.-smoothstep(.016,.095,abs(fract(stripe+split)-.5));
  let fine=1.-smoothstep(.069,.26,width);
  let q=mat2x2f(vec2f(.92,-.39),vec2f(.39,.92))*(st*vec2f(29.,43.))+vec2f(seed,phase);
  let tint=fract(vec3f(floor(q).xyx)*vec3f(.1031,.103,.0973));
  let h=tint+dot(tint,tint.yzx+33.33);
  let cell=fract((h.x+h.y)*h.z);
  let spot=fract(q)-(.24+.52*fract(h.zy));
  let fleck=(1.-smoothstep(.028,.241,length(spot)))*smoothstep(.923,.99,cell);
  let edge=select(abs(x)*.89+.32*st.y,length(vec2f(.66*x,st.y)),fan);
  let wear=smoothstep(.889,1.024,edge+.027*sin(2.47*stripe+seed));
  let dry=select(.31,.78,fall);
  let detail=1.-smoothstep(.01,.042,footprint);
  base*=1.+.165*veinlet*fine-.36*fleck*detail;
  base*=vec3f(1.)+vec3f(.13,-.378,-.21)*dry*wear*detail;
 }
 if(stem){base=select(vec3f(.072,.05,.027),vec3f(.183,.124,.049),fall&&!needle);}
 if(needle&&climate.y==3.){
  let load=smoothstep(.33,.87,n.y+.45*(phase-.5));
  base=mix(base,vec3f(.659,.73,.831),load*.89);
 }
 let visibility=leafShadow(p,n,sun,a,m1,3);
 let back=pow(max(0.,dot(-view,sun)),3.5);
 let transmit=select(.23+.44*back+.15*max(.0,-angle),.0,stem)*select(1.,.36,needle);
 let wrap=.096+.57*smoothstep(-.76,.89,angle);
 let rim=pow(1.-abs(dot(view,n)),3.);
 let direct=(vec3f(wrap)+vec3f(1.29,1.11,.54)*transmit)*visibility*select(.904,.734,fall);
 let ambient=sky*(.43+.59*up+.098*rim)+key*vec3f(.086,.076,.054);
 let wax=pow(abs(dot(n,normalize(sun+view))),24.)*visibility*(1.-back)*select(1.,0.,stem)*
     (1.-.74*smoothstep(.11,.57,footprint));
 let local=vec3f(1.,.62,.29)*look.w*(.034+.084*(1.-up));
 let color=base*(ambient+direct*key+local)+key*wax*select(.027,.064,climate.y==2.);
 return vec4f(color,range);
}
