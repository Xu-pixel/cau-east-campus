fn radiance(p:vec3f,n0:vec3f,tint:vec4f,f:vec4f,st:vec2f,eye:vec3f,sun:vec3f,key:vec3f,sky:vec3f,look:vec4f,m:f32,climate:vec4f,
  nearMatrix:mat4x4f,wideMatrix:mat4x4f,nearMap:texture_2d<f32>,wideMap:texture_2d<f32>,
  day:texture_2d<f32>,dusk:texture_2d<f32>,skyFilter:sampler,noise:texture_2d<f32>,rock:texture_2d<f32>,wall:texture_2d<f32>,turf:texture_2d<f32>,turfN:texture_2d<f32>,shrub:texture_2d<f32>,linearS:sampler,ground:texture_2d<f32>,clampS:sampler,asphalt:texture_2d<f32>,waterMap:texture_2d<f32>,glassMap:texture_2d<f32>,waterVP:mat4x4f,glassVP:mat4x4f,plane:vec4f,age:f32)->vec4f{
 let zone=i32(round(tint.a*255.));let k=zone;
 let ray=p-eye;let dist=max(.0001,length(ray));let view= -ray/dist;
 let spring=climate.x==0.;let autumn=climate.x==2.;
 let isDusk=look.w>.001;let frost=climate.y==3.;let cold=climate.x==3.;
 let sunlight=dot(-view,sun);
 var n=normalize(n0);
 n=select(n,-n,dot(n,view)< -.0001);
 let ng=n;
 let dir=abs(n);
 let top=dir.y>.61;
 let axes=select(select(p.xy,p.zy,dir.x>dir.z),p.xz,top);
 let dx=dpdx(axes);let dy=dpdy(axes);
 let footprint=max(length(dx),length(dy));
 let texWidth=max(vec2f(.0002),abs(dx)+abs(dy));
 let uv=axes;
 if(k==255){
  return vec4f(skyRadiance(day,dusk,skyFilter,-view,sun,look,m,climate,0.),1120.);
 }
 let capture=abs(plane.w)>.0001;
 if(capture&&dot(vec4f(p,1.),plane)<.033){discard;}
 let deciduous=k==9||k==66;
 let golden=deciduous&&autumn;
 let plant=deciduous||k==65||k==36||k==39||k==37;
 let glazing=k==2||k==12||k==15||k==21||k==24||k==25||k==32||k==51;
 let street=k==14;
 let cement=k==1||k==31||k==42||k==44;
 let walk=k==4||k==5||k==23||k==26;
 let bed=k==7||k==8;
 let flatGround=top&&(walk||k==61||k==13||k==27||k==28||street||k==29||k==0||k==1||k==8);
 if(capture&&plane.y>.5&&flatGround&&p.y<.47){discard;}
 let t0=textureSampleGrad(noise,linearS,axes*.0763,dx*.0763,dy*.0763);
 let t1=textureSampleGrad(noise,linearS,axes*.422+t0.gg*.066,dx*.422,dy*.422);
 let fine=textureSampleGrad(rock,linearS,axes*1.21+t1.ar*.032,dx*1.21,dy*1.21);
 let t2=textureSampleLevel(noise,linearS,p.xz*.00357+p.y*.002,0.);
 let lightUV=(p.xz+vec2f(192.,296.))/vec2f(448.,552.);
 let inMap=all(lightUV>=vec2f(0.))&&all(lightUV<=vec2f(1.));
 let map=select(vec2f(1.,0.),textureSampleLevel(ground,clampS,lightUV,clamp(log2(footprint*8.),0.,6.)).rg,inMap);
 let scatter=pow(max(.0,sunlight),12.);
 let ambient=sky*mix(.49,.72,max(0.,ng.y));
 let occlusion=mix(1.,map.r,exp(-max(0.,p.y-.3)*1.18));
 let contact=mix(.47,1.,smoothstep(-.28,1.63,p.y))*select(1.,1.12,top);
 let mortar=vec3f(.607,.538,.463);
 var albedo=pow(max(vec3f(.025),tint.rgb),vec3f(2.2));
 var rough=.78;
 var relief=vec2f(0.);
 var gloss=.03;
 var edge=1.;
 var fill=vec3f(0.);
 var wet=0.;
 let live=climate.y>=2.;
 let region=p.x>77.&&p.x<171.&&p.z> -46.4&&p.z<41.;
 let panelColor=hash2(floor(axes/vec2f(1.8,3.16)));
 let hash=hash2(floor(axes/vec2f(3.22,3.11)));
 if(plant){
   albedo*=max(vec3f(.18),mix(vec3f(1.),f.rgb,.58));
   if(k==36||k==39){albedo*=.263;}
   if(deciduous||k==65){
    albedo=albedo*vec3f(.61,.82,.54)*(.76+.41*t0.r);
    if(golden){
     // Broad pigment variation across each crown. Fine variation follows
     // the leaf atlas, including filtered edges and distant reflections.
     let blade=clamp(f.r/max(.295,f.a),0.,1.);
     let ginkgo=k==66;
     let shoot=clamp(.48+2.32*(tint.g-.49),0.,1.);
     let sunSide=clamp(.51+1.05*(t0.r-.5)+.47*(t2.g-.5)+.33*(blade-.5),0.,1.);
     let low=select(vec3f(.63,.242,.012),vec3f(.741,.347,.014),ginkgo);
     let high=select(vec3f(.93,.591,.037),vec3f(.962,.688,.054),ginkgo);
     let pigment=mix(low,high,sunSide);
     // Preserve twig silhouettes in the masks instead of tinting them yellow.
     let core=vec3f(.158,.081,.027);
     let leafScale=(.43+.765*blade)*(.653+.497*shoot)*(.73+.48*t1.r);
     albedo=mix(core,pigment*leafScale,smoothstep(.118,.308,blade));
    }
    if(spring&&deciduous){albedo*=vec3f(1.21,1.26,.94);}
    if(m==4.){albedo*=vec3f(1.27,1.,.78);}
   }
   relief=(f.gb-.5)*.34;
 }else if(bed){
   let soilMix=textureSampleLevel(noise,linearS,p.xz*.093,0.).r;
   let turn=mat2x2f(vec2f(.743,-.669),vec2f(.669,.743));
   let mask=smoothstep(.315,.69,soilMix*.53+.47*t1.r);
   let damp=climate.y==2.;
   if(k==8){
     // A measured-size photo sample and a rotated, offset sample. Blend by
     // slow soil variation instead of transparently repeating the same tile.
     let a=axes*.387;
     let b=turn*(axes*.452)+vec2f(.461,.347);
     let texA=textureSampleGrad(turf,linearS,a,dx*.387,dy*.387);
     let texB=textureSampleGrad(turf,linearS,b,turn*dx*.452,turn*dy*.452);
     let al=mix(texA.rgb,texB.rgb,mask);
     let micro=dot(al,vec3f(.242,.651,.107));
     let diversity=clamp(.55*soilMix+.36*t1.r+.09*t2.r,0.,1.);
     var base=mix(vec3f(.027,.068,.012),vec3f(.115,.182,.033),diversity);
     if(spring){base*=vec3f(1.08,1.21,1.06);}
     if(autumn){base=mix(base,vec3f(.26,.173,.052),.25+.49*diversity);}
     if(cold){base=mix(vec3f(.147,.095,.042),vec3f(.328,.242,.13),diversity);}
     let blade=clamp(pow(micro*2.14,2.38),.103,2.16);
     albedo=base*blade*(.635+.519*soilMix)*vec3f(.81,.86,1.);
     if(!cold){albedo=mix(albedo,vec3f(.142,.081,.029)*blade,.54*smoothstep(.135,.234,al.r-al.g+.024*t0.r));}
     let normalA=textureSampleGrad(turfN,linearS,a,dx*.387,dy*.387).rg;
     let normalB=textureSampleGrad(turfN,linearS,b,turn*dx*.452,turn*dy*.452).rg;
     let nm=mix((normalA-.5)*vec2f(1.,-1.),transpose(turn)*((normalB-.5)*vec2f(1.,-1.)),mask);
     // Carry the large patches and the darker, compressed thatch through
     // the transition to the mipmapped, mostly horizontal view of the lawn.
     let mid=smoothstep(4.6,16.,dist);
     let patches=clamp(.91+1.29*(t0.r-.5)+.72*(soilMix-.5)+.52*(t1.g-.5),.57,1.22);
     albedo*=mix(vec3f(1.),vec3f(.866,.923,.89)*patches,mid);
     relief=nm*.83;
     rough=.86;gloss=.012;
   }else{
     let m1=textureSampleGrad(shrub,linearS,axes*.613,dx*.613,dy*.613);
     let m2=textureSampleGrad(shrub,linearS,turn*axes*.73,turn*dx*.73,turn*dy*.73);
     let leaf=mix(m1.rgb,m2.rgb,mask);
     albedo=pow(max(vec3f(.044),leaf),vec3f(1.95))*(.68+.57*soilMix)*vec3f(.85,1.04,.88);
     if(spring){albedo*=vec3f(1.15,1.18,.931);}
     if(autumn){albedo*=vec3f(1.29,.934,.792);}
     if(cold){albedo*=vec3f(1.24,.723,.542);}
     // The little gaps between leaves reveal the dark heart of the shrub.
     albedo*=mix(.46,1.,smoothstep(3.6,10.5,dist));
     relief=(vec2f(leaf.r,leaf.g)-vec2f(.252,.347))*.46;
     rough=.684;gloss=.028;
   }
   if(damp){albedo*=.72;rough=.435;gloss*=1.31;}
 }else if(k==16||k==20||k==34||k==35||k==43){
   let freq=select(vec2f(1.36,.49),vec2f(.74,1.43),k==20);
   let grain=textureSampleGrad(wall,linearS,uv*freq,dx*freq,dy*freq);
   albedo*=.52+.42*t1.r+.52*grain.r;
   if(k==35){
    albedo=mix(vec3f(.112,.092,.051),vec3f(.532,.497,.394),smoothstep(.39,.65,t0.r*.4+t1.r*.46+grain.r*.14));
    albedo=mix(albedo,vec3f(.71,.697,.63),.72*(1.-smoothstep(.83,1.18,p.y)));
   }
   relief=(grain.gb-.5)*.44;
 }else if(street){
   let grit=textureSampleGrad(rock,linearS,uv*.69+t0.r*.08,dx*.69,dy*.69);
   albedo=mix(albedo,vec3f(.082,.089,.095),.42);
   albedo*=.34+.56*t0.r+.37*t1.b+.24*grit.r+.25*grit.a;
   albedo*=1.+.28*(fine.r-.501)+.31*(t2.g-.52);
   let slit=abs(.5-t0.r*.57-t1.g*.39-.04*fine.r);
   let fissure=(1.-smoothstep(.002,.013+.034*footprint,slit))*(1.-smoothstep(.006,.048,footprint))*smoothstep(.44,.68,t1.r);
   albedo*=1.-.4*fissure;
   let freq=vec2f(.119,.078);
   let band=uv*freq+t0.rg*.076;
   let tar1=textureSampleGrad(asphalt,linearS,band,dx*freq,dy*freq).g;
   let tar2=textureSampleGrad(asphalt,linearS,band.yx*1.34+vec2f(.452,.175),dx.yx*freq.yx*1.34,dy.yx*freq.yx*1.34).g;
   let tar=mix(tar1,tar2,smoothstep(.35,.63,t2.r*.48+t0.r*.52));
   albedo*=clamp(pow(max(.02,tar)*3.027,2.115),.104,1.728)*(.919+.27*(fine.r-.5));
   rough=.599+.18*t0.b+.11*tar;relief=(grit.gb-.5)*.41+(fine.gb-.5)*.265;
 }else if(walk||cement||k==6||k==0){
   let grid=select(select(vec2f(1.135,.72),vec2f(.298,.083),k==6),select(vec2f(.594,.314),vec2f(.306,.305),k==23),walk);
   let row=uv.y/grid.y;
   let layer=select(.0,fract(floor(row)*.5),k==6||walk);
   let cells=uv/grid+vec2f(layer,0.);
   let index=floor(cells);
   let shift=hash2(index);
   let inner=fract(cells);
   let rim=min(inner,1.-inner)*grid;
   let span=select(.0028,.0047,k==6);
   let seam=1.-(1.-coverage(rim.x,span,texWidth.x))*(1.-coverage(rim.y,span,texWidth.y));
   let fade=1.-smoothstep(grid.y*.24,grid.y*.96,footprint);
   let detail=select(1.,.0,k==0||k==31||k==42||k==26);
   let grain=textureSampleGrad(wall,linearS,axes*vec2f(.47,.67),dx*vec2f(.47,.67),dy*vec2f(.47,.67));
   let weather=.19*(t0.r-.5)+.137*(t1.r-.5)+.15*(fine.r-.5)+.08*(grain.r-.5);
   albedo*=1.+weather+detail*fade*(shift-.5)*select(.072,.19,walk||k==6);
   if(k==6){albedo=mix(albedo,mortar,.63*seam*fade);albedo*=vec3f(.839,.802,.76);}
   else{edge=1.-seam*fade*detail*.63;albedo*=edge;}
   if(k==26&&abs(p.x-.625)<1.23&&p.z> -1.11&&p.z< -.29){albedo*=.605;}
   relief=(fine.gb-.5)*.138+(grain.gb-.5)*.11+sign(inner-.5)*detail*fade*.17*vec2f(coverage(rim.x,span*2.,texWidth.x),coverage(rim.y,span*2.,texWidth.y));
   rough=.54+.2*t1.r;
   if(k==0){rough=.71;}
 }else if(k==59||k==60||k==61||k==62){
   // Fresh pigmented polyurethane and textured resin. No streaks, runoff
   // or bleaching. Fade only subpixel granules over distance.
   let granule=textureSampleGrad(rock,linearS,axes*2.85,dx*2.85,dy*2.85);
   let grip=k==60;
   let fresh=k==59;
   let intensity=select(.065,.119,grip)*(1.-smoothstep(.0036,.037,footprint));
   relief=(granule.gb-.5)*intensity;
   albedo*=select(.90,.756,fresh)*(1.+intensity*(granule.r-.5));
   gloss=select(.022,.044,grip);rough=select(.711,.547,grip);
   if(k==62){gloss=.092;rough=.39;}
   if(k==61){gloss=.048;rough=.64;}
   if(climate.y==2.){gloss*=1.39;rough*=.76;}
 }else if(k>=47&&k<=58&&k!=51&&k!=56){
   let axis=select(axes.y,p.x,top);
   let sw=select(texWidth.y,texWidth.x,top);
   let stepSize=select(.226,.115,k==48);
   let distRib=abs(fract(axis/stepSize+.5)-.5)*stepSize;
   let visible=1.-smoothstep(.025,stepSize*.83,sw);
   let seam=mix(.118,coverage(distRib,.0126,sw),visible);
   albedo*=.97-.441*seam+.07*t0.g;
   rough=.372;gloss=.135;
 }else if(k==10||k==18||k==40||k==56||k==3){
   gloss=select(.172,.36,k==56);rough=select(.412,.19,k==56);
   if(k==40){albedo*=.715;}
 }else if(k==17){
   let coord=axes/vec2f(3.3,3.14);
   let cell=floor(coord);let a=fract(coord);
   let d=abs(a-.5);
   let glass=(1.-smoothstep(.311,.347,d.x))*(1.-smoothstep(.266,.29,d.y));
   let val=hash2(cell);
   let tint2=mix(vec3f(.042,.073,.086),vec3f(.165,.237,.288),val);
   albedo=mix(albedo,tint2,glass*(1.-smoothstep(.79,2.8,footprint)));
   if(isDusk&&val>.70){fill+=glass*mix(vec3f(.673,.387,.131),vec3f(.332,.441,.627),fract(val*3.86));}
 }
 // @wear
 if(live&&flatGround&&!bed&&k!=13){
  wet=clamp(.22+weatherFilm+.91*smoothstep(.44,.63,t0.g*.73+t1.r*.27),0.,1.);
  albedo*=1.-.42*wet;rough=mix(rough,.148,wet);gloss+=wet*.17;
 }
 if(frost&&(plant||ng.y>.6||bed)&&!glazing){
  let w=select(.712,select(1.,.237,street||walk||k==0),ng.y>.6);
  let powder=select(smoothstep(.31,.561,t0.r*.6+t1.r*.4),.81,plant)*w;
  albedo=mix(albedo,vec3f(.739,.806,.952),powder);relief*=1.-powder*.67;
 }
 if(m==2.){albedo=select(vec3f(.73,.71,.67),vec3f(.354,.372,.39),plant||glazing||flatGround);rough=.91;gloss=.018;}
 n=normalize(n+select(select(vec3f(relief,0.),vec3f(0.,relief.yx),dir.x>dir.z),vec3f(relief.x,0.,relief.y),top));
 let nv=clamp(dot(n,view),0.,1.);
 let nl=max(0.,dot(sun,n));
 let vis=cineShadow(p,ng,sun,nearMap,wideMap,nearMatrix,wideMatrix,dist);
 let direct=key*nl*vis;
 let bounce=mix(vec3f(.157,.127,.087),vec3f(.062,.047,.036),max(0.,.8-n.y))*key*.31;
 let indirect=(ambient+bounce)*(.28+.72*occlusion)*select(mix(.55,1.,contact),1.,flatGround);
 var col=albedo*(indirect+direct);
 if(plant){
  let backlight=pow(max(.0,dot(sun,-view)),3.);
  col+=albedo*key*(.06+.88*backlight)*(.19+.81*vis);
  if(golden&&m!=2.){
    // A thin leaf also receives diffuse light from the opposite side.
    // Leave the bark, evergreen needles and snow out of the autumn lift.
    let twilight=look.y*(1.-climate.z);
    let diffuse=sky*(vec3f(.126+.085*abs(ng.y))+vec3f(.395,.55,.296)*twilight)*(.66+.34*occlusion);
    let through=key*(.18*max(0.,-dot(n,sun))+.092*backlight)*vis;
    col+=albedo*(diffuse+through)*select(1.,.25,frost);
  }
 }
 let halfDir=normalize(view+sun);
 let nh=max(.0,dot(n,halfDir));let rs=max(.008,rough*rough*rough*rough);
 let divisor=(1.+nh*nh*(rs-1.));
 let fres=gloss+(1.-gloss)*pow(1.-nv,5.);
 let spec=rs/(3.1416*divisor*divisor);
 let masking=(rough+1.)*(rough+1.)*.125;
 let specular=fres*spec*nl/(4.*mix(nv,1.,masking)*mix(nl,1.,masking)+.001);
 col+=key*vis*min(specular,1.95)*.48;
 let r=reflect(-view,n);
 if((glazing||k==13||wet>.001||k==56)&&m!=2.){
   let env=skyRadiance(day,dusk,skyFilter,r,sun,look,m,climate,2.);
   let around=atan2(r.z,r.x);
   let h=hash2(vec2f(floor(19.*around),1.));
   let skyline=.028+.17*h-min(.29,p.y*.008);
   let sil=smoothstep(skyline-.034,skyline+.014,r.y);
   let strip=fract(around*56.);
   let trans=fract((r.y+p.y*.009)*43.);
   let city=vec3f(.27,.312,.369)*(.35+.329*h+.29*max(step(.91,trans),step(.89,strip)));
   var reflectance=mix(city*(ambient+.21*key),min(vec3f(4.),env),sil);
   reflectance*=.618+.382*smoothstep(-.23,.014,r.y);
   if(!capture){
    if((wet>.0||k==13)&&plane.x>.5){
      let q=waterVP*vec4f(p.x,plane.z,p.z,1.);
      let tc=q.xy/q.w*vec2f(.5,-.5)+.5;
      let ripple=(t1.gb-.5)*.0078+(fine.bg-.5)*.0051;
      let amount=smoothstep(.002,.099,min(min(tc.x,tc.y),min(1.-tc.x,1.-tc.y)));
      let crossUV=tc+ripple;
      let spec=textureSampleLevel(waterMap,clampS,crossUV,0.).rgb;
      let b=textureSampleLevel(waterMap,clampS,crossUV+vec2f(.0011,.0032),0.).rgb;
      reflectance=mix(reflectance,min(vec3f(8.),mix(spec,b,.365)),amount);
    }
    if(glazing&&((plane.y==1.&&k==32)||(plane.y==2.&&p.x> -32.&&p.x<54.&&abs(p.z+45.)<1.31)||(plane.y==3.&&region&&abs(p.z-40.3)<1.75))){
      var u=p;
      if(plane.y==1.){u.x=100.60;}else if(plane.y==2.){u.z= -45.59;}else{u.z=40.88;}
      let q=glassVP*vec4f(u,1.);
      let tc=q.xy/q.w*vec2f(.5,-.5)+.5;
      let amount=smoothstep(.0,.04,min(min(tc.x,tc.y),min(1.-tc.x,1.-tc.y)));
      let spec=textureSampleLevel(glassMap,clampS,tc+(t0.rg-.5)*.002,0.).rgb;
      reflectance=mix(reflectance,spec,amount*.917);
    }
   }
   if(glazing){
    let smoothGlass=k==2||k==15||k==25||k==32||k==51;
    let windowBand=select(3.08,3.62,p.x< -55.);
    let v=fract((axes.y-5.4)/windowBand);
    let u=fract(axes.x/3.39);
    let randwin=hash2(vec2f(floor(axes.x/3.39),floor((axes.y-5.4)/windowBand)));
    let drape=step(.96-randwin*.48,u)*(.68+.26*cos(axes.x*40.))*(1.-smoothstep(.03,.12,texWidth.x));
    let blind=1.-.31*coverage(abs(fract(axes.y*5.)-.5),.063,texWidth.y*5.);
    var interior=albedo*vec3f(.36,.41,.43)*(.42+.61*randwin)*(indirect+direct*.32);
    interior+=drape*indirect*.137;
    let angle=select(.13,.278,smoothGlass)+.55*pow(1.-nv,3.);
    col=interior*blind+reflectance*vec3f(.658,.838,.96)*angle*(.77+.26*panelColor);
    if(glassDust>0.){
      let shade=hash2(floor(axes/vec2f(3.39,3.08))+vec2f(6.734,2.61));
      let curtain=mix(vec3f(.793,.874,.962),vec3f(1.174,1.077,.969),shade);
      let mask=(1.-smoothstep(.21,1.75,footprint))*age;
      col*=mix(vec3f(1.),curtain*(.895+.2*randwin),mask*.8);
      col=mix(col,vec3f(.187,.179,.154)*(indirect+direct*.37),glassDust*mask);
    }
    if(k==15){col*=.55;}
    if(k==51){col+=vec3f(.091,.133,.145)*indirect;}
    if(isDusk||m==4.){
      let isOn=k==21||(k==12&&tint.r>.327&&randwin>.231)||(k==25&&v>.31);
      let lampTone=mix(vec3f(1.,.56,.248),vec3f(.55,.8,1.),smoothstep(.534,.85,randwin));
      let line=(1.-smoothstep(.018,.052,abs(v-.795)))*(1.-smoothstep(.24,.31,abs(u-.5)));
      let dim=select(look.w,.219,m==4.);
      if(isOn){
       fill+=lampTone*dim*(.237+.52*randwin+.38*smoothstep(.35,.76,v)+1.06*line)*(.46+.54*blind)*(.97-.41*drape);
       if(region&&k==21&&p.y>5.4){fill=mix(fill,vec3f(.62,.83,.884),.55)*select(.4,1.1,abs(ng.y)>.5);}
      }
      if(region&&p.y<5.1&&abs(p.x-100.6)<2.){fill+=vec3f(.098,.189,.17)*(.16+.9*randwin);}
    }
   }else if(k==13){
    let distortion=t1.g-.5;
    col=mix(vec3f(.04,.12,.142)*indirect,reflectance,.38+.52*(1.-nv))*(1.+.26*distortion);
   }else if(k==56){col=reflectance*.66+vec3f(.11)*direct;}
   else{col+=reflectance*(.116+.526*pow(1.-nv,3.))*wet;}
 }
 if(isDusk&&m!=2.){
  let passiveLight=col;let constantFill=fill;
  // Pool from the path light beside the wall and the existing arcade.
  if(p.x>150.&&p.x<181.&&p.z>27.&&p.z<52.){
   let lamp=vec3f(173.44,5.66,41.29)-p;
   let r2=dot(lamp,lamp);
   let glow=select(.69,.21,lamp.y<-.15);
   let flank=vec3f(160.18,4.71,41.64)-p;
   let r3=dot(flank,flank);
   let strength=(.13+max(0.,dot(n,normalize(lamp))))*glow/(1.+r2*.067);
   let wash=(.17+max(0.,dot(n,normalize(flank))))/(1.+r3*.047);
   col+=albedo*(vec3f(1.08,.78,.425)*strength+vec3f(.354,.31,.247)*wash);
  }
  let groundLight=map.g*exp(-max(p.y-.42,.0)*.57);
  col+=vec3f(1.41,.738,.242)*albedo*groundLight*3.61;
  if(k==11||k==19||k==22||k==30||k==55){fill+=select(vec3f(6.9,4.45,2.25),vec3f(8.,9.,10.),k==30)*select(1.,4.,k==22||k==11);}
  if(flatGround&&p.x>=-30.&&p.z>47.&&p.z<70.){
   let off=vec2f(fract((p.x-30.3)/24.)*24.-12.,p.z-57.7);col+=albedo*vec3f(1.08,.853,.58)*exp(-.046*dot(off,off));
  }
  if(region){
   let depth=abs(p.z-36.4);let shaft=min(depth,abs(p.z+31.92));
   if(p.x<80.&&shaft<3.24&&p.y>5.38){col+=vec3f(.137,.169,.185)*smoothstep(.06,.96,fract((p.y-5.3)/3.075))*(1.-smoothstep(1.4,3.24,shaft));}
   if(p.y<4.9&&p.z< -18.&&p.x<99.&&tint.b>tint.r*1.38){fill+=vec3f(.016,.285,.71)*smoothstep(.23,.53,tint.b);}
  }
  if(abs(p.z+40.)<1.51&&p.x> -30.&&p.x<54.&&k==1&&abs(ng.x)>.58){
   col+=vec3f(.56,.363,.137)*pow(max(.0,cos(p.y*1.54)),5.)*(.269+.731*abs(ng.x));
  }
  col=mix(passiveLight,col,look.w);
  fill=mix(constantFill,fill,look.w);
 }
 let haze=pow(max(.0,dist*look.z),1.64);
 let fog=1.-exp(-haze*.138);
 var air=select(vec3f(.644,.741,.888),vec3f(.864,.66,.488),m==4.);
 if(m==1.||m==5.||m==7.){air=vec3f(.278,.245,.369);}
 if(m==6.){air=vec3f(.552,.638,.873);}
 if(m<0.){
   air=mix(mix(vec3f(.675,.771,.88),vec3f(.9,.655,.48),climate.w),vec3f(.045,.068,.111),climate.z);
   air=mix(air,vec3f(.51,.492,.637),look.w*(1.-climate.z)*.71);
 }
 if(m==8.){air=vec3f(.054,.07,.114);}
 let back=look.z*dist*scatter;
 let shafts=key*(.003+.168*back)*(.56+.44*vis);
 col=mix(col+fill+shafts,air,.94*fog);
 return vec4f(max(col,vec3f(0.)),dist);
}
fn useUV(point:vec2f)->vec2f{
 let core=clamp(point,vec2f(-184.,-164.),vec2f(212.,254.));
 return (vec2f(566.,1070.)+(core+vec2f(184.,164.))*vec2f(7.,6.44)+(point-core)*vec2f(1.41,1.415))/vec2f(3584.,4096.);
}
fn hash2(u:vec2f)->f32{
 let a=fract(u.xyx*vec3f(.1031,.103,.0973));
 let b=a+dot(a,a.yzx+33.33);return fract((b.x+b.y)*b.z);
}
fn coverage(d:f32,w:f32,pix:f32)->f32{
 return clamp((min(d+.5*pix,w)-max(d-.5*pix,-w))/max(.00001,pix),0.,1.);
}
fn skyRadiance(day:texture_2d<f32>,dusk:texture_2d<f32>,s:sampler,r:vec3f,sun:vec3f,look:vec4f,m:f32,climate:vec4f,lod:f32)->vec3f{
 let a=atan2(r.z,r.x)-atan2(sun.z,sun.x);
 let srcAlt=mix(.838,.11,look.y);
 let y=asin(clamp(r.y,-1.,1.));
 let shift=srcAlt-asin(sun.y);
 let t=clamp(y+shift*smoothstep(.0,.27,y),-.09,1.55);
 let uv=vec2f(.597+a/6.283185,.5-t/3.141593);
 let base=textureSampleLevel(day,s,uv,lod).rgb;
 let evening=textureSampleLevel(dusk,s,uv,lod).rgb;
 var c=mix(base,evening,look.y)*look.x;
 if(m<0.){
   let cloudy=select(select(select(.0,.83,climate.y==1.),.34,climate.y==2.),.61,climate.y==3.);
   let warm=climate.w;
   let duskSun=textureSampleLevel(dusk,s,vec2f(.594+a/6.283185,.5-y/3.141593),lod).rgb;
   c=mix(c,duskSun*mix(vec3f(2.21,1.08,.611),vec3f(.884,.811,1.39),smoothstep(.017,.347,y)),warm*.73);
   let tintSun=mix(vec3f(1.),vec3f(1.16,.648,.727),smoothstep(.124,.91,look.y));
   c*=tintSun;
   let greysky=vec3f(.697,.783,.937)*(.562+.373*clamp(base.g,.0,2.))*mix(.68,1.,smoothstep(.33,.88,look.x));
   c=mix(c,greysky,cloudy);
   let nightSky=vec3f(.002,.006,.016)+base*.009+vec3f(.055,.064,.101)*exp(-max(.0,r.y)*6.);
   c=mix(c,nightSky,climate.z);
   c+=vec3f(.33,.149,.067)*pow(max(0.,dot(r,sun)),22.)*(1.-climate.z)*(1.-cloudy);
 }
 if(m==4.){
   let t2=vec2f(.594+a/6.283185,.5-y/3.141593);
   let cloud=textureSampleLevel(dusk,s,t2,lod).rgb;
   c=mix(base*.86,cloud*.63,.91);
   c*=mix(vec3f(1.69,.847,.559),vec3f(.849,.774,1.14),smoothstep(.018,.383,y));
  }
 if(m==1.){c=c*vec3f(.285,.416,.769)+vec3f(.057,.081,.15);}
 if(m==2.){c=vec3f(.74,.762,.778);}
 if(m==5.){c=c*vec3f(.78,.492,.87)+vec3f(.19,.117,.25);}
 if(m==6.){c=c*vec3f(.54,.695,1.)+vec3f(.19,.263,.387);}
 if(m==7.){c=c*vec3f(1.04,.363,.76)+vec3f(.126,.083,.184);}
 if(m==8.){c=vec3f(.003,.006,.014)+base*.011+vec3f(.044,.051,.082)*exp(-max(.0,r.y)*7.);}
 let scatter=pow(max(.0,dot(r,sun)),26.);
 if(m==4.||m==3.||m==0.){c+=vec3f(.316,.169,.07)*scatter;}
 return min(vec3f(16.),max(vec3f(.0002),c));
}
fn filterSun(tc:vec2f,z:f32,mapTex:texture_2d<f32>,radius:f32,spin:f32)->f32{
 let size=vec2f(textureDimensions(mapTex));var light=0.;
 var d=vec2f(cos(spin),sin(spin));
 for(var i=0;i<16;i++){
   d=vec2f(-.73737*d.x-.67549*d.y,.67549*d.x-.73737*d.y);
   let loc=vec2i(tc*size+radius*d*sqrt((f32(i)+.35)/16.));
   let raw=textureLoad(mapTex,loc,0).rg;
   light+=step(z,raw.r+raw.g/255.);
 }
 return light/16.;
}
fn cineShadow(p:vec3f,n:vec3f,sun:vec3f,a:texture_2d<f32>,b:texture_2d<f32>,vp:mat4x4f,vw:mat4x4f,dist:f32)->f32{
 let slope=1.-max(.0,dot(n,sun));let spin=hash2(floor(p.xz*78.+p.y*43.))*6.283;
 let pa=p+n*(.027+.078*slope);
 let uv=(vp*vec4f(pa,1.)).xy*vec2f(.5,-.5)+.5;
 let fade=smoothstep(.425,.493,max(abs(uv.x-.5),abs(uv.y-.5)));
 var nearVal=1.;var farVal=1.;
 if(fade<1.){nearVal=filterSun(uv,.5-(dot(pa,sun)+.036+.026*slope)/2400.,a,1.86,spin);}
 if(fade>.0){
  let pb=p+n*(.11+.28*slope);
  let uvb=(vw*vec4f(pb,1.)).xy*vec2f(.5,-.5)+.5;
  if(all(uvb>vec2f(.001))&&all(uvb<vec2f(.999))){farVal=filterSun(uvb,.5-(dot(pb,sun)+.136)/2400.,b,1.38,spin);}
 }
 return mix(nearVal,farVal,fade);
}
