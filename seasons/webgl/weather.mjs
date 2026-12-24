// Baked once per preset into the HDR sky cube. Direction-space fields keep
// cirrus continuous across cubemap seams and in the windows / wet pavement.
export const seasonalSky=`
float plume(vec3 q){
  vec3 a=q;
  float s=0.,k=.52;
  for(int i=0;i<uCloudDetail;i++){
    s+=k*skN(a);
    a=skRot*(a*2.134)+vec3(14.35,7.85,21.8);k*=.514;
  }
  return s;
}
vec3 seasonalRadiance(vec3 d,float t){
  vec3 sun=normalize(vec3(-1.,.043,.221));
  float y=max(0.,d.y),west=smoothstep(-.25,.998,-d.x);
  float sw=clamp(dot(d,sun),0.,1.);
  float dist=length(sun-d);
  float az=d.z+.39*(d.x+1.);
  float w=skTurb(d*vec3(3.2,4.8,2.8)+vec3(11.54,16.12,-65.2));
  if(t==6.){
    // Diffuse snowy blue hour, with a deep zenith and a veiled horizon.
    float q=clamp(y*1.27+.059*w,0.,1.);
    vec3 c=mix(vec3(.662,.777,1.026),vec3(.097,.166,.327),smoothstep(.0,.31,q));
    c=mix(c,vec3(.021,.049,.123),smoothstep(.121,.68,q));
    return c*(.96+.205*w)+vec3(.081,.073,.123)*pow(sw,9.);
  }
  float anvil=plume(d*vec3(3.21,8.53,1.92)+vec3(-7.,9.329,13.48));
  float ripple=skTurb(d*vec3(12.12,36.54,11.13)+18.562);
  float h=y+.074*az+.133*d.x*d.z*d.z+.051*w+.008*ripple;
  vec3 squall=vec3(d.x*4.206+az*.514,h*16.251,d.z*2.904)+vec3(13.83,15.8,20.1);
  float body=plume(squall+vec3(.0,w*.76,.121));
  float scratch=plume(squall*vec3(4.0,6.33,2.22)+1.68*w+vec3(3.41,13.21,1.56));
  float bank=smoothstep(.391,.689,.68*body+.23*scratch+.09*anvil);
  float thin=smoothstep(.437,.68,.4*body+.346*scratch+.254*anvil);
  float softness=smoothstep(.014,.17,y);
  if(t==4.){
   bank=smoothstep(.364,.727,.54*body+.32*scratch+.14*anvil);
   vec3 clear=mix(vec3(.652,.244,.054),vec3(.184,.228,.345),smoothstep(.026,.38,y));
   clear=mix(clear,vec3(.036,.098,.227),smoothstep(.29,1.,y));
   vec3 light=vec3(1.76,.268,.024)*exp(-12.9*y)*pow(sw,8.1);
   light+=vec3(1.98,.411,.038)*skRadial(dist*10.82);
   vec3 haze=mix(vec3(.427,.212,.197),vec3(.102,.101,.178),smoothstep(.091,.63,y+.164*w));
   vec3 high=vec3(.832,.371,.182)*(.32+.68*west)*(1.-smoothstep(.091,.44,y));
   float under=smoothstep(.017,.165,y+.056*az-.143*(anvil-.5));
   vec3 cap=mix(vec3(1.72,.463,.051),haze,under);
   float opening=1.-smoothstep(.496,.76,.48*anvil+.427*bank+.093*scratch);
   vec3 sky=mix(clear+light,cap+high*thin,mix(.1,.962,bank)*(.62+.38*under));
   sky+=high*(.4+.61*softness)*(.5*scratch+.84*thin);
   sky+=vec3(9.63,4.2,.54)*skRadial(dist*46.4)*(.33+.74*opening);
   sky+=vec3(25.,15.,7.)*(1.-smoothstep(.0049,.0073,dist))*opening;
   float strokes=smoothstep(.523,.72,scratch*.63+body*.224+.146*anvil);
   sky=mix(sky,mix(vec3(.963,.531,.312),vec3(.454,.351,.356),smoothstep(.167,.392,y)),.717*strokes*softness);
   sky*=vec3(.817,.727,.731)*(1.06+.23*anvil-.612*bank);
   float heat=1.-smoothstep(.014,.19,y);
   sky*=mix(vec3(1.),vec3(1.08,.893,.656),heat*west);
   sky+=vec3(.118,.022,.023)*strokes*west;
   return mix(sky*.84,sky,west);
  }
  if(t==5.){
   float q=smoothstep(-.29,.365,y+.147*az+.105*w);
   vec3 c=mix(vec3(.82,.368,.272),vec3(.174,.146,.347),q);
   c=mix(c,vec3(.066,.066,.206),smoothstep(.306,.89,y));
   float v=y+.20*d.z-.069*w;
   vec3 lining=vec3(.81,.132,.09)*exp(-38.*pow(abs(v-.072),1.86));
   c+=lining*(.27+.716*west)*(.35+.745*anvil);
   c=mix(c,vec3(.234,.125,.231)+vec3(.152,.113,.198)*body,bank*.37);
   c+=vec3(.56,.24,.188)*thin*(.36+.64*west)*exp(-3.12*y);
   return c*mix(.56,1.,west)+vec3(.036,.033,.087);
  }
  // The high red stratum lights up after the direct solar disc has gone.
  float q=y-.081*az+.183*d.z*d.z+.049*w+.013*ripple;
  float core=exp(-pow(abs(q-.225)*16.08,1.8));
  float billows=smoothstep(.328,.606,body*.546+anvil*.258+scratch*.196);
  vec3 night=mix(vec3(.256,.206,.371),vec3(.087,.059,.208),smoothstep(.023,.38,y));
  night=mix(night,vec3(.018,.029,.108),smoothstep(.23,.96,y));
  vec3 flush=mix(vec3(.316,.144,.268),vec3(.128,.058,.171),smoothstep(.025,.479,y));
  vec3 sky=mix(night,flush,.652*bank);
  vec3 red=vec3(2.397,.012,.023)*core+vec3(.311,.031,.081)*exp(-.59*abs(7.1*q-1.37));
  sky+=red*(.126+billows*1.142+.071*thin)*pow(sw,3.7);
  sky+=vec3(.357,.103,.045)*exp(-23.*y)*west;
  sky+=vec3(.23,.022,.064)*bank*exp(-147.*abs(q-.083)*abs(q-.083));
  return sky;
}
`;

export const snowSurface=`
// A cold dusting collects on upward facing branches, roof edges, hedge tops,
// tree wells and grass. Keep the travelled stone courses and inlay exposed.
float snowDepth(int k,vec3 p,vec3 ng,bool ground){
 if(k==38)return 1.;
 if(k==36)return .86;
 if(k==39)return .54;
 if(k==37)return .62;
 if(k==35||k==16)return .71*smoothstep(-.023,.47,ng.y);
 if(k==9)return .67*smoothstep(.171,.925,ng.y);
 if(abs(ng.y)<.65){
  if(k==7&&p.y>.175)return .41*smoothstep(.26,.56,p.y);
  return 0.;
 }
 if(ng.y<0.)return 0.;
 float fresh=sfField(p.xz*.197).r,wind=sfField(p.xz*.836).g;
 float cold=.61*fresh+.39*wind;
 if(k==7||k==8||k==28)return .838+.156*cold;
 if(k==20||k==43||k==42)return p.y>.326?.75*smoothstep(.24,.63,cold):.08;
 if(ground){
   if(k==26||k==23)return 0.;
   if(k==14)return .134*smoothstep(.61,.76,cold);
   return .439*smoothstep(.531,.741,cold);
 }
 if(p.y>3.48&&(k==3||k==1||k==10||k==6||k==0))return .883;
 return 0.;
}
`;
