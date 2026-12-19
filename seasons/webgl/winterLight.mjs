// Winter remains a daylight model. Sky and material inputs are evaluated in
// linear radiance before the common exposure, antialiasing and lens passes.
export const winterSkyGLSL=`
vec3 decemberSky(vec3 d){
 float y=max(.0,d.y),alt=max(.01,y);
 vec3 sun=normalize(vec3(-.49,.525,.87));
 float f=max(0.,dot(sun,d)),sp=length(sun-d);
 vec3 c=mix(vec3(.72,.907,1.18),vec3(.059,.157,.405),1.-exp(-5.11*y));
 c+=vec3(.136,.132,.118)*pow(f,3.);
 vec2 v=d.xz/(.096+y);
 v=mat2(.857,.515,-.515,.857)*v;
 vec2 uv=v*vec2(.43,.91)+vec2(2.51,-1.42);
 float t=skN2(uv*1.07)+.47*skN2(uv*2.9)+.196*skN2(uv*7.7);
 uv+=.267*vec2(t,t-.74);
 float w=.52*skN2(uv)+.24*skN2(uv*2.37)+.13*skN2(uv*5.93)+.067*skN2(uv*13.45)+.032*skN2(uv*32.2)+.016*skN2(uv*68.9);
 float bank=exp(-pow(abs(y-.26-.053*d.x-.06*(t-.6))*6.9,2.));
 float soft=smoothstep(.521,.781,w+.096*bank)*smoothstep(.006,.138,y);
 float haze=smoothstep(.43,.82,w)*.152;
 c=mix(c,mix(vec3(.68,.752,.864),vec3(1.43,1.45,1.55),.25+.48*bank+.23*f),(.68*soft+haze)*(.66+.34*bank));
 c+=vec3(1.37,1.15,.79)*(1.76/(1.+245.*sp*sp)+.36/(1.+9.7*sp*sp)+6.1*exp(-107.*sp));
 c+=vec3(71.,62.,43.)*(1.-smoothstep(.00425,.00534,sp));
 return c;
}
`;
export const decemberGLSL=`
void finishCampus(int k,vec3 p,vec3 g,vec2 st,float D,inout vec3 c,inout vec3 n,inout float rough){
 bool side=abs(g.x)>.67,cap=abs(g.y)>.65;
 vec2 v=cap?p.xz:side?p.zy:p.xy;
 vec3 u=side?vec3(0.,0.,1.):vec3(1.,0.,0.),up=cap?vec3(0.,0.,1.):vec3(0.,1.,0.);
 float size=max(.00004,length(fwidth(v)));
 if(k==1 && !cap){
  vec4 strata=sfField(v*vec2(.514,.18));
  vec4 grit=texture(uSurface,vec3(v*1.32,1.));
  vec4 coarse=sfField(v*.306+strata.r*.13);
  float flake=smoothstep(.73,.98,grit.r)-1.38*(1.-smoothstep(.07,.30,grit.r));
  float intensity=1.-smoothstep(.004,.057,size);
  float limestone=.27*(grit.r-.5)+.15*(strata.r-.5)+.071*(coarse.r-.5)+flake*.18;
  float ageing=smoothstep(.53,.82,sfField(v*vec2(1.07,.073)+vec2(coarse.r*.017)).r);
  c*=1.+(.43+.57*intensity)*limestone-.087*ageing;
  if(p.x> -30.&&p.x<50.&&p.z<=-39.96&&p.z>=-134.3){
   c*=vec3(1.026,.987,.947)*(1.-.038*coarse.a);
   c+=vec3(.041,.012,-.028)*(coarse.r-.5);
   vec2 seam=sfLine(min(st,1.-st),max(fwidth(st),vec2(.0001)),vec2(.0036));
   c*=1.-.31*max(seam.x,seam.y)*smoothstep(.51,.99,max(abs(g.x),abs(g.z)));
  }
  n=normalize(n+.119*intensity*(u*(grit.g-.5)+up*(grit.b-.5)));
 }
 if(k==31||k==42||k==43){
  vec4 a=sfField(v*.107+.457),b=sfField(v*.637+a.bg*.02),f=texture(uSurface,vec3(v*.941,1.));
  vec4 rain=sfField(v*vec2(.516,.054)+.04*a.gb);
  float drip=smoothstep(.528,.792,rain.r)*(.3+.8*smoothstep(.23,.63,a.r));
  if(k==31){
   float rep=sfHash(floor(v*vec2(.15,.333)+.14));
   float flake=smoothstep(.674,.751,a.r*.5+b.r*.3+.2*f.r);
   float strain=smoothstep(.47,.71,b.r+.132*rain.b)*smoothstep(.46,.78,a.r);
   c*=1.+.113*(a.g-.5)+.172*(b.r-.5)+.198*(f.r-.5)-drip*.132-.065*strain+.061*(rep-.5);
   c+=vec3(.12,.157,.137)*(flake+min(.85,b.a*.41));
   c*=1.-.156*(1.-smoothstep(.08,.64,p.y+.19*a.r));
   rough=.872;
  }else if(k==42){
   float efflorescence=(1.-smoothstep(.006,.204,p.y-.136*b.r))*smoothstep(.563,.72,.78*b.r+.22*f.r);
   c=mix(c*(.77+.26*b.r+.16*(a.r-.5)+.43*(f.r-.43)-.21*drip),vec3(.85,.824,.763),efflorescence);
   rough=.904;
  }else{
   vec2 uv=vec2(v.x*4.82,v.y*.31);
   vec4 wood=sfField(uv+.071*a.r);
   c*=.952+.28*(b.r-.45)+.364*(wood.r-.5)-.135*drip;
   c*=1.-.21*(1.-smoothstep(.001,.007,abs(fract(v.x*12.6)-.5)*.08));
  }
  n=normalize(n+(.14+.21*b.a)*((f.g-.5)*u+(f.b-.5)*up));
 }
 if(k==40){
  vec2 hole=(fract(v*vec2(13.,12.))-.5);
  float mask=1.-smoothstep(.123,.285,length(hole));
  c*=1.-mix(mask*.89,.156,smoothstep(.023,.089,size));
 }
 if(k==33){
  vec2 q=st-.5;
  float r=length(q),da=atan(q.y,q.x);
  c=mix(vec3(.12,.135,.14),vec3(.333,.354,.354),.58+.39*cos(da*5.-r*8.));
  c+=vec3(.174)*smoothstep(.34,.88,cos(r*148.));
  c=mix(c,vec3(.628,.636,.606),smoothstep(.419,.446,r)+.7*(1.-smoothstep(.034,.086,r)));
 }
 if(k==41){
  vec2 seam=abs(fract(vec2(st.x+st.y,st.x-st.y)+.5)-.5);
  float puffy=smoothstep(.008,.283,min(seam.x,seam.y));
  vec4 noise=sfField(v*vec2(1.27,.66));
  c*=.847+.157*puffy+.11*(noise.g-.5);
  n=normalize(n+vec3(.14*cos(st.x*6.28),.13*sin(st.y*6.28),.124*(noise.b-.5)));
  rough=.426;
 }
 if(!uWinter)return;
 if(k==7||k==8){
  vec4 low=sfField(v*.086+.26),mid=sfField(v*.434+low.gg*.18),twigs=sfField(v*1.286);
  vec3 tan=mix(vec3(.345,.243,.166),vec3(.75,.629,.397),.52+.98*(low.r-.5));
  vec3 he=mix(vec3(.261,.228,.125),vec3(.439,.313,.154),smoothstep(.391,.72,low.r+.056*sin(.3*p.x)));
  float value=dot(c,vec3(.4,.48,.12));
  c=(k==7?he:tan)*(.234+1.67*value+.38*(mid.r-.5)+.32*(twigs.b-.5));
  c*=k==7?(.647+.354*max(.0,g.y)):(.93+.124*twigs.g);
  // Sunlit paving remains clear. Remnants shrink away from the sheltered beds.
  if(g.y>.64&&p.y>-.13){
   float deposit=.43*low.r+.26*mid.r+.16*twigs.r+.15*sfField(v*vec2(.17,.43)+.85).r;
   float limit=k==7?.566:.599;
   limit+=.059*smoothstep(-84.,-44.,p.z)+.045*smoothstep(-15.,.2,p.z);
   float m=smoothstep(limit-.012,limit+.024,deposit+.072*twigs.a);
   c=mix(c,vec3(.934,.955,.976)*(.97+.07*twigs.r),m);
   n=normalize(mix(n,g,m*.77));
   rough=.87;
  }
  // Distant turf has no distinct snow clumps or repeating blade normals.
  if(k==8&&D>51.){
    float fade=smoothstep(51.,139.,D);
    vec2 site=p.xz*.00351;
    float broad=sfField(site+sfField(site*.586).gb*.269).r;
    vec3 meadow=mix(vec3(.322,.317,.232),vec3(.556,.469,.313),broad);
    c=mix(c,meadow,.938*fade);n=normalize(mix(n,g,fade));
  }
 }
 if(k==38){
  vec4 f=sfField(v*2.04);
  c*=.934+.1*f.r+.075*(f.g-.5);
  n=normalize(n+.16*(f.rgb-.5));
 }
 if(k==28)c*=vec3(.84,.826,.898);
}
`;
