fn leafLight(p:vec3f,n0:vec3f,coords:vec2f,pigment:vec3f,root:vec4f,identity:vec2f,eye:vec3f,sun:vec3f,key:vec3f,sky:vec3f,look:vec4f,climate:vec4f,m1:mat4x4f,m2:mat4x4f,a:texture_2d<f32>,b:texture_2d<f32>,wind:vec4f)->vec4f {
 let view=normalize(eye-p);
 let range=length(eye-p);
 let n=normalize(n0);
 let fan=root.w>1.5;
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
 if(fall){
  base=mix(vec3f(.338,.094,.006),vec3f(.94,.552,.043),.76*vigor+.24*gene);
  if(fan){base*=vec3f(1.,1.16,1.14);}
 }
 // Radiating veins split toward the two lobes. A broadleaf carries side
 // veins and a waxier midrib. Suppress subpixel marks beyond close focus.
 let x=2.*st.x-1.;
 let stripe=select(st.y*8.6-.23*abs(x)-x*x*1.29,atan2(x,max(.09,st.y))*16.,fan);
 let width=fwidth(stripe);
 if(stem&&range>wind.z*.935){discard;}
 let rib=(1.-smoothstep(.0,.083,abs(x)))*select(1.,.22,fan);
 let veins=(1.-smoothstep(.04,.165,abs(fract(stripe)-.5)))*(1.-smoothstep(.045,.43,width));
 let ridge=select(.0,cos(stripe*1.63+seed)*.057*(1.-smoothstep(.16,1.26,width)),fan);
 base*=shade*(.786+.273*st.y+.421*rib+.241*veins+ridge);
 if(stem){base=select(vec3f(.103,.082,.034),vec3f(.256,.135,.034),fall);}
 let visibility=leafShadow(p,n,sun,a,m1,3);
 let back=pow(max(0.,dot(-view,sun)),3.5);
 let transmit=select(.23+.44*back+.15*max(.0,-angle),.0,stem);
 let wrap=.096+.57*smoothstep(-.76,.89,angle);
 let rim=pow(1.-abs(dot(view,n)),3.);
 let direct=(vec3f(wrap)+vec3f(1.29,1.11,.54)*transmit)*visibility*select(.904,.734,fall);
 let ambient=sky*(.43+.59*up+.098*rim)+key*vec3f(.086,.076,.054);
 let wax=pow(abs(dot(n,normalize(sun+view))),24.)*visibility*(1.-back)*select(1.,0.,stem);
 let local=vec3f(1.,.62,.29)*look.w*(.034+.084*(1.-up));
 let color=base*(ambient+direct*key+local)+key*wax*select(.027,.064,climate.y==2.);
 return vec4f(color,range);
}
