fn radiance(p:vec3f,n0:vec3f,tint:vec4f,f:vec4f,st:vec2f,eye:vec3f,sun:vec3f,key:vec3f,sky:vec3f,look:vec4f,m:f32,climate:vec4f,
  nearMatrix:mat4x4f,wideMatrix:mat4x4f,nearMap:texture_2d<f32>,wideMap:texture_2d<f32>,
  environment:texture_2d<f32>,skyFilter:sampler,noise:texture_2d<f32>,rock:texture_2d<f32>,materials:texture_2d_array<f32>,barkTex:texture_2d_array<f32>,cracks:texture_2d<f32>,shrub:texture_2d<f32>,linearS:sampler,ground:texture_2d<f32>,clampS:sampler,markings:texture_2d<f32>,waterMap:texture_2d<f32>,glassMap:texture_2d<f32>,waterVP:mat4x4f,glassVP:mat4x4f,plane:vec4f,age:f32,bounceMap:texture_2d<f32>,useBake:f32)->vec4f{
 let zone=i32(round(tint.a*255.));
 let cladding=zone==67||zone==68;
 let fieldGlass=zone==71||zone==72;
 let k=select(select(select(zone,1,cladding),12,fieldGlass),16,zone==99||zone==100);
 let ray=p-eye;let dist=max(.0001,length(ray));let view= -ray/dist;
 let spring=climate.x==0.;let autumn=climate.x==2.;
 let isDusk=look.w>.001;let frost=climate.y==3.;let cold=climate.x==3.;
 let sunlight=dot(-view,sun);
 var n=normalize(n0);
 n=select(n,-n,dot(n,view)< -.0001);
 let ng=n;
 // Measure the geometric normal footprint before divergent material paths.
 let dnX=dpdx(ng);let dnY=dpdy(ng);
 let normalSpread=dot(dnX,dnX)+dot(dnY,dnY);
 let dir=abs(n);
 let top=dir.y>.61;
 // Keep continuous derivatives over snow shoulders. Changing projection at
 // the lip would select a coarse light-map mip and draw a dotted seam.
 let axes=select(select(select(p.xy,p.zy,dir.x>dir.z),p.xz,top),p.xz+p.y*vec2f(.32,.47),k==38);
 let dx=dpdx(axes);let dy=dpdy(axes);
 let footprint=max(length(dx),length(dy));
 let texWidth=max(vec2f(.0002),abs(dx)+abs(dy));
 let su=dpdx(st);let sv=dpdy(st);
 // Use the continuous circumference even where the dominant world-facing
 // axis changes. Only whole turns in U are valid at the duplicated seam.
 let worldDx=dpdx(p);let worldDy=dpdy(p);
 let cylinder=vec2f(st.x,-p.y*.937)+mat2x2f(vec2f(.137,.113),vec2f(-.079,-.207))*p.xz;
 let cylX=dpdx(cylinder);let cylY=dpdy(cylinder);
 let uv=axes;
 if(k==255){
  return vec4f(skyRadiance(environment,skyFilter,-view,sun,0.),1120.);
 }
 let capture=abs(plane.w)>.0001;
 let deciduous=k==9||k==66;
 let golden=deciduous&&autumn;
 let plant=deciduous||k==65||k==36||k==39||k==37;
 let glazing=k==2||k==12||k==15||k==21||k==24||k==25||k==32||k==51;
 let street=k==14;
 let cement=k==1||k==31||k==42||k==44;
 let walk=k==4||k==5||k==23||k==26;
 let bed=k==7||k==8;
 let flatGround=top&&(walk||k==61||k==13||k==27||k==28||street||k==29||k==0||k==1||k==8);
 let lightUV=(p.xz+vec2f(576.,784.))/vec2f(960.,1280.);
 let inMap=all(lightUV>=vec2f(0.))&&all(lightUV<=vec2f(1.));
 let lightLod=clamp(log2(footprint*5.),0.,6.);
 let map=select(vec2f(1.,0.),textureSampleLevel(ground,clampS,lightUV,lightLod).rg,inMap);
 // Premultiplied branch atlas. Decode colour and normal *after* mip
 // interpolation. The crown normal stays fixed when the camera walks past.
 if((deciduous||k==65)&&m!=2.){
   let fir=k==65;
   let crown=normalize(n0);
   let blade=clamp(f.rgb/max(.22,f.a),vec3f(.0),vec3f(1.));
   let paper=smoothstep(.145,.325,blade.r);
   let varN=(blade.gb-.5)*(.81-.48*smoothstep(12.,82.,dist));
   let leafN=normalize(crown+vec3f(varN.x,varN.y,-.63*varN.x+.56*varN.y));
   let clusterTone=textureSampleLevel(noise,linearS,(p.xz+vec2f(.63,-.42)*p.y)*.129,clamp(log2(1.+dist*.096),0.,5.)).r;
   let shoot=clamp((tint.g-.215)*2.175,.0,1.);
   let health=clamp(.43*clusterTone+.42*shoot+.15*blade.r,0.,1.);
   let shade=clamp(.493+.546*shoot+.77*(blade.r-.56)+.32*(clusterTone-.51),.29,1.37);
   let twig=vec3f(.082,.047,.026)*(.65+.415*shade);
   var pigment=mix(vec3f(.041,.089,.024),vec3f(.211,.32,.083),health*health);
   // Local tint variation from the tree seed, independent of screen position.
   pigment*=vec3f(clamp(tint.r/max(.1,tint.g),.68,1.02),1.,.83+tint.b);
   if(spring){pigment*=vec3f(1.19,1.115,1.02);}
   if(fir){pigment=mix(vec3f(.018,.053,.032),vec3f(.083,.159,.062),health);}
   if(golden){
    let ginkgo=select(.0,1.,k==66);
    pigment=mix(vec3f(.427,.133,.008),vec3f(.93,.567,.052),health);
    pigment*=vec3f(1.,.98+.143*ginkgo,.94+.37*ginkgo);
    if(k==9&&st.x<.5){
     pigment=mix(pigment,vec3f(.17,.207,.028),.24+.29*(1.-health));
    }
   }
   // The exposed shelves hold snow. Undersides and some tips stay green.
   let load=crown.y+1.44*(clusterTone-.5)+.87*(blade.r-.58);
   let powder=select(.0,.957*smoothstep(.084,.62,load),fir&&frost);
   var al=mix(twig,pigment*shade,paper);
   al=mix(al,vec3f(.701,.769,.893),powder);
   let facing=dot(sun,leafN);
   let lateral=smoothstep(-.69,.94,facing);
   let height=clamp(crown.y*.45+.55,.0,1.);
   let back=pow(max(.0,sunlight),4.);
   let thin=paper*(1.-powder)*select(1.,.39,fir);
   let through=thin*(.15+.20*max(.0,-facing)+back*(.44+.19*blade.r));
   let transColor=select(vec3f(1.53,1.14,.48),vec3f(1.17,1.08,.48),golden);
   // Match near geometry with a smaller footprint on distant leaf cards.
   var vis=0.;
   if(dist<55.){vis=leafShadow(p,crown,sun,nearMap,nearMatrix,2);}
   if(dist>42.){
     let distant=cineShadow(p,crown,sun,nearMap,wideMap,nearMatrix,wideMatrix,clampS);
     vis=mix(vis,distant,smoothstep(42.,55.,dist));
   }
   let direct=key*vis*(vec3f(.037+.754*lateral)+through*transColor)*select(.91,.745,golden);
   let shadeLight=sky*(.538+.53*height+.19*shoot)*mix(.65,1.,height)*select(1.,1.16,fir);
   let warm=key*vec3f(.114,.109,.069)*(.28+.72*health);
   let bulb=map.g*exp(-abs(p.y-3.65)*.39);
   let nightLight=vec3f(1.,.73,.47)*look.w*(.008+.33*bulb)*(.65+.54*(1.-height));
   let skyRim=(.042+.096*climate.w)*pow(1.-abs(dot(leafN,view)),3.);
   let ambient=shadeLight+warm+nightLight+sky*skyRim;
   let halfway=normalize(sun+view);
   let wax=pow(max(.0,dot(leafN,halfway)),22.)*vis*thin*(1.-back);
   let glint=key*wax*select(.026,.054,climate.y==2.)*(1.-smoothstep(8.,51.,dist));
   let lit=al*(direct+ambient)+glint;
   return vec4f(aerial(lit,dist,sunlight,key,sky,look,climate),dist);
 }
 // Recover metric edge directions, including reflected and rotated faces.
 // The sign of the UV Jacobian is essential on the north and west returns.
 let jacST=su.x*sv.y-su.y*sv.x;
 let areaUV=max(1e-10,abs(jacST));
 let dU=(dx*sv.y-dy*su.y)*(sign(jacST)/areaUV);
 let dV=(dy*su.x-dx*sv.x)*(sign(jacST)/areaUV);
 let sizeST=min(vec2f(300.),vec2f(length(dU),length(dV)));
 // Shared address for pigment, normal, grout, bevel, wear and dampness.
 // The half-unit shift must also be undone when finding the centre
 // in site metres. floor/fract preserve the bond on negative rows.
 let paverSize=select(vec2f(.594,.314),vec2f(.306,.305),k==23);
 let regular=axes/paverSize;
 let stagger=vec2f(fract(floor(regular.y)*.5),0.);
 let paverPhase=regular+stagger;
 let paverId=floor(paverPhase);
 var paverOffset=vec2f(0.);
 if(walk){
  paverOffset=vec2f(hash2(paverId),hash2(paverId+vec2f(19.4,73.8)))*3.71;
 }
 let t0=textureSampleGrad(noise,linearS,axes*.0763,dx*.0763,dy*.0763);
 let t1=textureSampleGrad(noise,linearS,axes*.422+t0.gg*.066,dx*.422,dy*.422);
 let fine=textureSampleGrad(rock,linearS,axes*1.21+t1.ar*.032,dx*1.21,dy*1.21);
 let t2=textureSampleLevel(noise,linearS,p.xz*.00357+p.y*.002,0.);
 let zenith=clamp(.51+.49*ng.y,0.,1.);
 let ambient=sky*(.338+.451*zenith)*mix(vec3f(1.),vec3f(1.08,1.018,.994),look.y);
 let occlusion=mix(1.,map.r,exp(-max(0.,p.y-.3)*1.18));
 let contact=mix(.47,1.,smoothstep(-.28,1.63,p.y))*select(1.,1.12,top||k==38);

 var albedo=pow(max(vec3f(.025),tint.rgb),vec3f(2.2));
 if((k==4||k==5)&&top){
  let center=(paverId+.5-stagger)*paverSize;
  let base=albedo;
  albedo=plazaTint(axes,center,base);
  // Integrate both pigments only inside the pixel that actually straddles
  // a joint. Across courses, the neighbour is offset by half a stone.
  let side=fract(paverPhase)-.5;
  let overlap=max(vec2f(0.),.5-(.5-abs(side))*paverSize/texWidth);
  let portion=max(overlap.x,overlap.y);
  if(portion>0.&&axes.x> -34.&&axes.x<13.&&axes.y> -41.&&axes.y<56.){
   let adjacent=select(vec2f(sign(side.x),0.),vec2f(.5*sign(side.x),sign(side.y)),overlap.y>overlap.x);
   let other=plazaTint(axes,center+adjacent*paverSize,base);
   albedo=mix(albedo,other,portion);
  }
 }
 var rough=.78;
 var materialAO=1.;
 var relief=vec2f(0.);
 var gloss=.03;
 var edge=1.;
 var fill=vec3f(0.);
 var wet=0.;
 let live=climate.y==2.;
 let region=p.x>77.&&p.x<171.&&p.z> -46.4&&p.z<41.;
 let panelColor=hash2(floor(axes/vec2f(1.8,3.16)));
 let hash=hash2(floor(axes/vec2f(3.22,3.11)));
 if(plant){
   // Winter sprays carry actual sRGB pigment in all three channels.
   // Recover it after filtering, so fine stems keep their colour in the mips.
   let dry=clamp(f.rgb/max(.12,f.a),vec3f(.03),vec3f(1.));
   albedo*=dry*dry*select(1.15,1.39,k==36);
   relief=(dry.gb-.38)*.22;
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
     let texA=textureSampleGrad(materials,linearS,a,4,dx*.387,dy*.387);
     let texB=textureSampleGrad(materials,linearS,b,4,turn*dx*.452,turn*dy*.452);
     let al=mix(texA,texB,mask);
     let micro=al.r;
     let diversity=clamp(.55*soilMix+.36*t1.r+.09*t2.r,0.,1.);
     var base=mix(vec3f(.027,.068,.012),vec3f(.115,.182,.033),diversity);
     if(spring){base*=vec3f(1.08,1.21,1.06);}
     if(autumn){base=mix(base,vec3f(.26,.173,.052),.25+.49*diversity);}
     if(cold){base=mix(vec3f(.147,.095,.042),vec3f(.328,.242,.13),diversity);}
     let blade=clamp(pow(micro*2.14,2.38),.103,2.16);
     albedo=base*blade*(.635+.519*soilMix)*vec3f(.81,.86,1.);
     if(!cold){albedo=mix(albedo,vec3f(.142,.081,.029)*blade,.42*smoothstep(.544,.78,.7*t0.b+.3*t1.g));}
     let nm=mix(texA.gb-.5,transpose(turn)*(texB.gb-.5),mask);
     // Carry the large patches and the darker, compressed thatch through
     // the transition to the mipmapped, mostly horizontal view of the lawn.
     let mid=smoothstep(4.6,16.,dist);
     let patches=clamp(.91+1.29*(t0.r-.5)+.72*(soilMix-.5)+.52*(t1.g-.5),.57,1.22);
     albedo*=mix(vec3f(1.),vec3f(.866,.923,.89)*patches,mid);
     relief=nm*.83;
     rough=clamp(.282+.647*al.a,.591,.963);gloss=.012;
   }else{
     let m1=textureSampleGrad(shrub,linearS,axes*.613,dx*.613,dy*.613);
     let m2=textureSampleGrad(shrub,linearS,turn*axes*.73,turn*dx*.73,turn*dy*.73);
     let leaf=mix(m1.rgb,m2.rgb,mask);
     albedo=pow(max(vec3f(.044),leaf),vec3f(1.95))*(.68+.57*soilMix)*vec3f(.85,1.04,.88);
     if(spring){albedo*=vec3f(1.15,1.18,.931);}
     if(autumn){albedo*=vec3f(1.29,.934,.792);}
     if(cold){albedo=albedo*vec3f(1.38,.509,.418)+vec3f(.023,.008,.002)*(.7+.56*soilMix);}
     // The little gaps between leaves reveal the dark heart of the shrub.
     albedo*=mix(.46,1.,smoothstep(3.6,10.5,dist));
     relief=(vec2f(leaf.r,leaf.g)-vec2f(.252,.347))*.46;
     rough=.684;gloss=.028;
   }
   if(damp){albedo*=.72;rough=.435;gloss*=1.31;}
 }else if((k==16||k==35)&&(st.y<.002||dist>86.)){
   // Sub-centimetre twigs have no stable tangent basis at this scale.
   albedo*=.79+.26*t1.g;
   rough=.84;
 }else if(k==16||k==35){
   // V follows the trunk or the arc of the branch. Use a whole revolution
   // in U so a cut around the back of the trunk never opens a vertical seam.
   let trunk=st.y>.5;let limb=!trunk&&st.y>.002;
   let freq=vec2f(1.73,-.72);
   let arc=vec2f(1.,-21.6);
   let treeUV=select(select(uv*freq,cylinder,trunk),st*arc,limb);
   let tx=select(select(dx*freq,cylX,trunk),su*arc,limb);
   let ty=select(select(dy*freq,cylY,trunk),sv*arc,limb);
   let scan=textureNumLayers(barkTex)==8u;
   let broadLayer=select(0,6,zone==100);
   let layer=select(0,select(select(broadLayer,2,zone==99),4,k==35),scan);
   let base=textureSampleGrad(barkTex,linearS,treeUV,layer,tx,ty);
   let cloud=textureSampleGrad(noise,linearS,(p.xy+p.z*vec2f(.652,-.313))*.618,tx,ty).r;
   // Reconstruct the tangent plane from the unwrapped branch. Narrow
   // twigs without a second coordinate keep their geometric normal.
   let tangentRaw=(worldDx*ty.y-worldDy*tx.y)*sign(tx.x*ty.y-tx.y*ty.x);
   let across=normalize(vec3f(ng.z,.0001,-ng.x));
   let projected=tangentRaw-dot(tangentRaw,ng)*ng;
   let tangent=normalize(select(across,projected,dot(projected,projected)>1.e-16));
   let down=cross(tangent,ng);
   let closeBark=1.-smoothstep(3.,13.,dist);
   let amount=select(.0,.012*closeBark,scan&&trunk);
   let shift=vec2f(dot(view,tangent),dot(view,down))*(base.r-.5)*amount/max(.36,dot(view,ng));
   let q=treeUV+shift;
   var grain=base;
   if(amount>.0){grain=textureSampleGrad(barkTex,linearS,q,layer,tx,ty);}
   let grow=vec2f(3.,2.473);
   let chips=textureSampleGrad(barkTex,linearS,q*grow+.318,layer,tx*grow,ty*grow);
   let weathering=.29*(cloud-.5)+.35*(chips.r-.5);
   var furrow=grain.a+.47*(chips.a-.39);
   var dyed=albedo*clamp(1.+1.27*(grain.r-.48)+.63*(chips.r-.48)-.52*(grain.a-.39)+weathering,.213,1.73);
   var reliefScale=1.24;
   rough=clamp(.74+.178*grain.a,.51,.98);
   if(scan){
    let color=textureSampleGrad(barkTex,linearS,q,layer+1,tx,ty);
    let barkRGB=pow(max(vec3f(.015),color.rgb),vec3f(2.2));
    let localDye=clamp(tint.rgb/vec3f(.403,.36,.305),vec3f(.57),vec3f(1.38));
    let treeTone=select(select(1.44,1.37,layer==2),.77,layer==6);
    dyed=barkRGB*mix(vec3f(1.),localDye,.56)*treeTone;
    let depth=.78*(grain.r-.48)+.47*(chips.r-.5);
    dyed*=clamp(1.+depth+weathering,.39,1.59);
    furrow=.6-grain.r*.64+.63*(1.-color.a)+.31*(.49-chips.r);
    materialAO=clamp(color.a*(1.07-.36*furrow),.43,1.);
    rough=clamp(grain.a+.086*weathering,.48,.97);
    reliefScale=select(2.15,3.24,trunk)*(1.-.31*smoothstep(4.,22.,dist));
   }
   if(k==35){
    let plate=smoothstep(.424,.493,.49*cloud+.28*grain.r+.23*chips.r);
    let oldBark=vec3f(.107,.097,.063)+.93*dyed;
    let flake=vec3f(.372,.356,.287)+.72*dyed;
    dyed=mix(oldBark,flake,plate)*(.51+.78*grain.r+weathering);
   }
   // Lime catches the raised flakes. Leave streaks of bark in the
   // crevices and feather the brush line instead of a white sleeve.
   let transition=.081+min(.24,abs(su.y)+abs(sv.y));
   let paint=smoothstep(.5-transition,.5+transition,2.*st.y-1.+weathering*1.68);
   let crack=furrow+.28*weathering+.74*(.5-chips.r)+.213*(fine.r-.5);
   let lime=paint*smoothstep(.51,.61,st.y)*(1.-smoothstep(.206,.446,crack));
   let chalk=vec3f(.533,.518,.492)*clamp(.81+.81*(grain.r-.29)+.96*weathering,.31,1.33);
   albedo=mix(dyed,chalk,.89*lime)*select(1.,.753,live);
   let slope=((grain.gb-.5)+.423*(chips.gb-.5))*reliefScale*select(1.,.68,k==35);
   if(trunk||limb){
    n=normalize(ng+(tangent*slope.x+down*slope.y)*(1.-.19*lime));
   }
   rough=clamp(rough+.07*lime-select(0.,.21,live),.44,.98);
 }else if(k==34){
   // Loose protective fabric. A turn advances about 89 mm. Integrate the
   // rolled edge over its footprint and fade the weave before Nyquist.
   let weaveUV=vec2f(st.x,p.y);
   let tx=vec2f(su.x,dx.y);let ty=vec2f(sv.x,dy.y);
   let freq=vec2f(1.,2.64);
   let cloth=textureSampleGrad(noise,linearS,weaveUV*freq+p.xz*.12,tx*freq,ty*freq);
   let turn=p.y*11.28+st.x+.27*(cloth.r-.5)+.113*(t1.r-.5);
   let pixel=max(.001,abs(su.x)+abs(sv.x)+11.28*(abs(dx.y)+abs(dy.y)));
   let seam=slats(turn-.13,.029,pixel);let lip=slats(turn-.191,.021,pixel);
   let fibre=.071*sin(turn*125.6637)*(1.-smoothstep(.012,.046,pixel));
   let across=normalize(vec3f(ng.z,.001,-ng.x));
   let wrinkle=vec3f(0.,.32*seam-.28*lip+.27*(t1.r-.5),0.);
   n=normalize(ng+across*(.19*(cloth.b-.49)+.13*(cloth.r-.5))+wrinkle);
   albedo*=1.04-.43*seam+.42*lip+fibre+.56*(cloth.r-.47)+.28*(cloth.g-.48);
   rough=select(.617,.453,live);gloss=.046;
 }else if(k==20||k==43){
   let freq=vec2f(1.12,.572);
   let grain=textureSampleGrad(materials,linearS,uv.yx*freq,3,dx.yx*freq,dy.yx*freq);
   albedo*=clamp(.98+.24*(t1.r-.5)+3.75*(grain.r-.197),.52,1.56);
   relief=(grain.bg-.5)*1.44;
   rough=clamp(.587+grain.a-.892,.375,.83);
 }else if(k==27||k==28){
   // The pile combs along the roll. Fine fibres give way to the seam,
   // tufts and alternating direction of the field strips at low angles.
   let pitch=vec2f(1.71,.574);
   let blade=textureSampleGrad(materials,linearS,uv*pitch,4,dx*pitch,dy*pitch);
   let weave=textureSampleGrad(noise,linearS,uv*.31,dx*.31,dy*.31);
   let fade=1.-smoothstep(.03,.75,footprint);
   if(k==28){
    let seam=slats(axes.x*.25+.113,.0033,max(texWidth.x*.25,.001));
    let lay=sin(3.14159*floor(p.z/5.275)+1.41);
    let fibre=blade.r-.43;
    albedo*=clamp(1.11+.49*(weave.r-.5)+1.38*fibre*fade+.084*lay-.192*seam,.63,1.65);
    rough=clamp(.799+.25*(blade.a-.7),.64,.98);
    relief=(blade.gb-.5)*vec2f(.71,.289);
   }else{
    albedo*=1.085+.42*(weave.b-.5)+.3*(t0.g-.5)+.67*(fine.r-.5)*fade;
    relief=(fine.gb-.5)*.41;rough=.847;
   }
 }else if(street){
   // The coarse crack network has a much longer period than the aggregate.
   // Use unwrapped derivatives for both scans, including across a repeat.
   let tar=textureSampleGrad(cracks,linearS,uv*.092+t0.rg*.051,dx*.092,dy*.092).r;
   let fissure=smoothstep(.037,.163,.309-tar)*smoothstep(.31,.67,t0.g);
   albedo=mix(albedo,vec3f(.092,.094,.098),.43);
   albedo*=clamp(.981+.46*(t0.r-.5)+.25*(t2.g-.52)+.137*(t1.r-.5)-.56*fissure,.34,1.37);
   rough=.713+.11*(t0.b-.5);gloss=.046;
   relief=(fine.gb-.5)*.186;
 }else if(walk||cement||k==0){
   let grid=select(vec2f(1.135,.72),paverSize,walk);
   let cells=select(uv/grid,paverPhase,walk);
   let index=floor(cells);
   let shift=hash2(index);
   let inner=fract(cells);
   let rim=min(inner,1.-inner)*grid;
   let span=.0028;
   var seam=1.-(1.-coverage(rim.x,span,texWidth.x))*(1.-coverage(rim.y,span,texWidth.y));
   if(cladding){
     // Panel UVs follow each staggered joint. Integrate narrow strips, even
     // at grazing angles, instead of sampling the illuminated tile returns.
     let ds=max(abs(su)+abs(sv),vec2f(.00001));
     let edgeUV=min(st,1.-st);
     let halfWidth=vec2f(.007,select(.008,.026,zone==68&&st.y<.5));
     let joint=halfWidth*ds/texWidth;
     let vx=coverage(edgeUV.x,joint.x,ds.x);
     let vy=coverage(edgeUV.y,joint.y,ds.y);
     seam=1.-(1.-vx)*(1.-vy);
   }
   let fade=1.-smoothstep(grid.y*.24,grid.y*.96,footprint);
   let detail=select(1.,.0,k==0||k==31||k==42||k==26);
   let cloudUV=vec2f(.171,.304);
   let grain=textureSampleGrad(rock,linearS,(axes+paverOffset)*cloudUV+t0.rr*.041,dx*cloudUV,dy*cloudUV);
   let weather=.128*(t0.r-.5)+.129*(t1.r-.5)+.21*(fine.r-.5)+.144*(grain.r-.5);
   albedo*=1.+weather+detail*fade*(shift-.5)*select(.072,.32,walk)*select(1.,0.,cladding);
   edge=1.-seam*fade*detail*.63;albedo*=edge;
   if(k==26&&abs(p.x-.625)<1.23&&p.z> -1.11&&p.z< -.29){albedo*=.605;}
   relief=(fine.gb-.5)*.138+(grain.gb-.5)*.11;
   if(!cladding){relief+=sign(inner-.5)*detail*fade*.17*vec2f(coverage(rim.x,span*2.,texWidth.x),coverage(rim.y,span*2.,texWidth.y));}
   rough=.53+.164*t1.r+.112*(fine.a-.5);
   if(walk){
    let finish=hash2(index+vec2f(.67,12.8))-.5;
    albedo*=vec3f(1.)+vec3f(.114,.015,-.087)*finish*fade;
    rough+=.13*finish*fade;
    relief+=.033*(paverOffset/3.71-.5)*fade;
   }
   relief+=.088*(fine.bg-.5)*(1.-smoothstep(.004,.028,footprint));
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
 }else if(k==103){
   // The irregularly folded leaves share the shrub atlas. The tint
   // and the seasonal change belong only to the tower creeper.
   let leaf=textureSampleGrad(shrub,linearS,axes*.693,dx*.693,dy*.693).rgb;
   let age=smoothstep(.33,.731,t1.r*.62+t0.g*.38);
   albedo*=clamp(vec3f(.31)+leaf*vec3f(2.91,2.39,3.19),vec3f(.428),vec3f(1.95));
   if(spring){albedo*=vec3f(1.08,1.16,.89);}
   if(autumn){albedo*=mix(vec3f(1.64,.84,.68),vec3f(3.16,.211,.48),age);}
   relief=(leaf.rg-vec2f(.252,.347))*.41;
   rough=.733;gloss=.026;
 }else if(k==102){
   // Cast bronze. Fade the pits at a distance with the filtered grain
   // and weathering fields already in use for the stonework.
   let pit=fine.r-.5;
   let verdigris=smoothstep(.572,.797,t1.r*.73+t0.g*.27);
   albedo*=mix(vec3f(1.01,.964,.911),vec3f(.667,.881,.91),verdigris)
     *clamp(1.+.78*pit+.36*(t1.g-.5),.56,1.46);
   relief=(fine.gb-.5)*.46+(t1.gb-.5)*.108;
   rough=clamp(.524+.177*verdigris-.28*pit,.405,.83);
   gloss=.14-.057*verdigris;
 }else if(k==10||k==18||k==40||k==56||k==3){
   gloss=select(.172,.36,k==56);rough=select(.412,.19,k==56);
   if(k==40){albedo*=.715;}
 }else if(k==17&&!top&&m!=2.){
   // The low three blue bits encode the architectural family. Fit full
   // openings to the face and align storeys with the model's slab heights.
   let family:i32=i32(round(tint.b*255.))&7;
   let tower:bool=family==3;
   let facade:f32=select(p.z,p.x,dir.x>dir.z);
   let orient:f32=select(sign(n0.z),-sign(n0.x),dir.x>dir.z);
   let area:f32=max(.0000000001,abs(su.x*sv.y-su.y*sv.x));
   let size:vec2f=vec2f(length(dx*sv.y-dy*su.y),length(dy*su.x-dx*sv.x))/area;
   let base:f32=select(.31,1.52,all(abs(tint.rgb*255.-vec3f(183.,123.,96.))<vec3f(.5))||
      all(abs(tint.rgb*255.-vec3f(199.,174.,135.))<vec3f(.5))||all(abs(tint.rgb*255.-vec3f(177.,170.,153.))<vec3f(.5)));
   let height:f32=3.1*max(1.,round((size.y-base)/3.1))+base;
   let pitch:f32=select(3.31,3.1,p.x< -510.);
   let grid:vec2f=vec2f(axes.x*orient/pitch,(st.y*height-base)/3.1);
   let roomId:vec2f=floor(grid)+vec2f(1.63,8.7)*floor(facade*.47);
   let bay:f32=hash2(vec2f(roomId.x,floor(facade*.41)));
   let row:f32=hash2(vec2f(floor(facade*.27),roomId.y));
   let local:vec2f=(fract(grid)-vec2f(.5,.542))*vec2f(pitch,3.1);
   var extent:vec2f=vec2f(1.113,.946);
   if(family==0&&bay<.217){extent.x=.736;}
   if(family==1||family==2||family==7){extent=vec2f(1.308,1.016);}
   if(tower){extent=vec2f(1.445,1.293);}
   if(family==4||family==5||family==6){extent=vec2f(select(.682,.967,family==4),1.085);}
   let clearance:f32=min(st.x*size.x-local.x,(1.-st.x)*size.x+local.x)-extent.x;
   let complete:f32=smoothstep(-.03,.15,clearance)*step(0.,grid.y);
   let resolve:f32=1.-smoothstep(.61,2.27,max(texWidth.x,texWidth.y));
   let win:f32=mix(.398,complete*paneBox(local,extent,texWidth),resolve);
   let skirt:f32=slats(grid.y-.085,.043,texWidth.y/3.1);
   let sill:f32=paneBox(local+vec2f(0.,extent.y+.059),extent*vec2f(1.12,0.)+vec2f(0.,.06),texWidth)*complete;
   let apron:f32=paneBox(local+vec2f(0.,extent.y+.166),vec2f(extent.x+.108,.056),texWidth)*complete;
   let grain:f32=hash2(floor(axes/vec2f(.242,.067)+vec2f(.5*floor(axes.y/.067),0.)));
   let laid:vec2f=axes/vec2f(.242,.067);
   let joint:f32=max(slats(laid.y,.039,texWidth.y/.067),slats(laid.x+.5*floor(laid.y),.012,texWidth.x/.242));
   let brick:f32=select(.0,1.-smoothstep(.024,.108,footprint),family==0||family==7);
   albedo*=.889+.095*bay+.076*row+brick*((grain-.5)*.258-.176*joint);
   albedo=mix(albedo,vec3f(.431,.399,.355),clamp(.284*skirt+.83*sill,0.,1.));
   albedo*=1.-.34*apron;
   if(win>0.){
     let cosine:f32=max(.093,abs(dot(view,ng)));
     let drift:vec2f= -vec2f(select(view.x,view.z,dir.x>dir.z)*orient,view.y)/cosine;
     let skyRay:vec3f=reflect(-view,ng);
     let env:vec3f=skyRadiance(environment,skyFilter,skyRay,sun,1.73);
     let sheen:f32=select(.122,.258,tower)+.46*pow(1.-cosine,3.);
     let mirror:vec3f=mix(ambient*.361,min(env,vec3f(3.)),smoothstep(-.126,.116,skyRay.y))*vec3f(.678,.871,.986)*sheen;
     let occupancy:f32=smoothstep(.604,.785,hash2(roomId)+.21*(row-.5));
     let lamp:vec3f=roomLamp(roomId,look.w*occupancy);
     let day:vec3f=ambient+.091*key;
     let window:vec3f=windowUnit(local,extent,drift,texWidth,max(.25,dist*cosine),0.,roomId,day,lamp,mirror,17);
     fill+=mix(day*.174+look.w*vec3f(.067,.048,.035),window,resolve)*win;
     albedo*=1.-win;
   }
 }
 // Painted graphics and individual grilles use the four corners of the actual
 // face. Tile, bark and paving periods stay in metres across separate meshes.
 let sampleId=zone;
 let alongLane=p.x> -173.&&p.x< -68.&&p.z> -6.&&p.z<14.;
 if(cold&&alongLane&&street&&!frost){albedo*=vec3f(1.81,1.75,1.62);}
 if(cold&&alongLane&&k==6){albedo=albedo*vec3f(.859,1.08,1.13)+vec3f(.014);}

 if(!fieldGlass&&sampleId>=69&&sampleId<=92&&m!=2.){
   var span=vec2f(0.);
   switch sampleId {
    case 69:{span=vec2f(.69,.91);}
    case 70:{span=vec2f(1.314,.493);}
    case 79:{span=vec2f(3.6,4.91);}
    case 80:{span=vec2f(1.027,.811);}
    case 81:{span=vec2f(1.21,.412);}
    case 82:{span=vec2f(1.16,.61);}
    case 83:{span=vec2f(1.63,.914);}
    case 84:{span=vec2f(.32,1.19);}
    case 88:{span=vec2f(2.36,1.72);}
    case 89:{span=vec2f(2.1,1.6);}
    case 90:{span=vec2f(1.76,1.57);}
    case 91:{span=vec2f(.728,1.31);}
    case 92:{span=vec2f(0.);}
    default:{}
   }
   let repeat=span.x>0.;
   let inv=1./max(vec2f(.01),span);
   let coord=axes*inv+select(vec2f(0.),vec2f(t1.r-.5,t0.g-.5)*.127,sampleId==80||sampleId==83);
   let sampleUV=select(st,1.-abs(fract(.5*coord)*2.-1.),repeat);
   let col=sampleId-69;
   let scale=select(vec2f(.25,.125),vec2f(1.,.25),sampleId==92);
   let base=select(vec2f(f32(col%4),f32(col/4)),vec2f(0.,3.),sampleId==92);
   let turn=(sampleId>=75&&sampleId<=78)||sampleId==87;
   let tileUV=select(vec2f(sampleUV.x,1.-sampleUV.y),1.-sampleUV.yx,turn);
   let tc=(base+.004+.992*tileUV)*scale;
   let gx=clamp(select(select(su,dx*inv,repeat)*vec2f(1.,-1.),-su.yx,turn),vec2f(-.15),vec2f(.15));
   let gy=clamp(select(select(sv,dy*inv,repeat)*vec2f(1.,-1.),-sv.yx,turn),vec2f(-.15),vec2f(.15));
   let texel=textureSampleGrad(markings,linearS,tc,gx*scale,gy*scale).rgb;
   let photo=pow(max(texel,vec3f(.018)),vec3f(2.06));
   if(!repeat){
    albedo=photo*1.29;
    if(sampleId==92){
     let pitch=vec2f(292.,52.);
     let aperture=1.-smoothstep(.24,.48,length(fract(st*pitch)-.5));
     let fade=1.-smoothstep(.17,.84,max(length(su*pitch),length(sv*pitch)));
     fill+=photo*vec3f(5.8,1.67,.85)*mix(.66,.21+aperture,fade);
     albedo*=.058;
    }
    if(sampleId==74){albedo*=vec3f(.349,.555,.65);rough=.83;gloss=.036;}
    if(sampleId==75||sampleId==76||sampleId==77){albedo=albedo*vec3f(.659,.686,.703)+.022;rough=.872;gloss=.023;}
    if(sampleId==73||sampleId==85){gloss=.114;rough=.57;}
   }else{
    let amount=1.-smoothstep(.045,.32,footprint);
    if(sampleId==90){
     albedo=mix(albedo,photo*1.046*(.76+.45*t1.g),.37*amount);
    }else if(sampleId==91){
     albedo*=.866+.21*texel.g;
    }else{
     var fac=1.14;
     if(sampleId==69){
      let q=abs(fract(axes/.106)-.5)*.106;
      let joint=coverage(q.x,.0014,texWidth.x)+coverage(q.y,.0014,texWidth.y);
      fac=1.25+.32*joint*(1.-smoothstep(.013,.084,footprint));
     }
     if(sampleId==70){fac=1.83;}
     if(sampleId==89){fac=2.08;}
     if(sampleId==80){fac=1.;}
     let strength=select(.38,.92,sampleId==70||sampleId==80||sampleId==83);
     albedo=mix(albedo,fac*photo,strength*(.71+.29*amount))*(.836+.185*t1.g+.168*fine.r);
     rough=select(.728,.383,sampleId==79);
     relief=(fine.gb-.5)*.187+(t1.gb-.5)*.053;
    }
   }
 }
 // Polished stone, screen metal and raked brick joints are evaluated in
 // metres so a close view gains relief without magnifying an image.
 if((k==93||k==97)&&m!=2.){
  let vein=abs(sin(dot(axes,vec2f(17.3,12.4))+6.1*t1.r+8.7*t0.b+1.78*fine.r));
  let seam=abs(fract(axes/vec2f(.935,.638)+.5)-.5)*vec2f(.935,.638);
  let joint=max(coverage(seam.x,.003,texWidth.x),coverage(seam.y,.003,texWidth.y));
  albedo*=vec3f(.821,.852,.86)*(.846+.184*t1.g+.129*fine.r-.152*pow(vein,17.)-.31*joint);
  relief=(fine.gb-.5)*.052+(t1.gb-.5)*.028;
  rough=select(.367,.23,k==97);gloss=.19;
 }
 if(k==94||k==96){rough=select(.324,.189,k==96);gloss=.24;}
 // @finishes
 // @wear
 if(live&&flatGround&&!bed&&k!=13){
  wet=clamp(.22+weatherFilm+.91*smoothstep(.44,.63,t0.g*.73+t1.r*.27),0.,1.);
  albedo*=1.-.42*wet;rough=mix(rough,.148,wet);gloss+=wet*.17;
 }
 if(frost&&!glazing){
  var powder=0.;
  var compact=0.;
  var sediment=0.;
  var snowRough=.886;
  var crust=vec3f(.776,.838,.929);
  var snowNormal=(t1.gb-.5)*.101+(fine.gb-.5)*.093;
  if(k==7||k==36||k==37||k==39||k==16||k==35){
   let clump=.49*t0.r+.39*t1.g+.12*fine.a;
   let dust=.48*t1.r+.27*t0.g+.25*fine.r;
   if(k==7){powder=.95*smoothstep(.19,.78,ng.y+.72*(dust-.45));}
   else if(k==36){
    // Narrow shoot tips hold only a dusting. Accumulation follows the
    // branch rather than flipping with the side facing the camera.
    let load=smoothstep(.241,.705,dust+.3*(clump-.44));
    let shelf=smoothstep(.09,.76,normalize(n0).y);
    let girth=smoothstep(.18,.74,f.a);
    powder=.073+.456*load*(.42+.58*shelf)*(.46+.54*girth);
   }else if(k==37||k==39){powder=select(.72,.54,k==39)*smoothstep(.26,.69,dust+.4*(clump-.44));}
   else{powder=.817*smoothstep(.27,.825,normalize(n0).y+.51*(clump-.45));}
   crust*=.91+.159*clump+.097*(dust-.46);
  }else if((ng.y>.38||k==38)&&k!=13&&k!=63&&k!=64&&k!=95&&k!=97){
   // Northwest wind sweeps long ridges over the roofs and smaller ripples
   // across them. Offset a second sample across the ridge for its slope.
   // Both frequencies and the offset are in site space, also in reflections.
   let wind=mat2x2f(vec2f(.052,-.209),vec2f(.065,.168));
   let q=wind*axes+vec2f(.12,.071)*tone0;
   let gust=textureSampleGrad(noise,linearS,q,wind*dx,wind*dy).r-.5;
   var slope=0.;
   var ripple=0.;
   if(wearDetail>0.){
    let lee=textureSampleGrad(noise,linearS,q+vec2f(0.,.019),wind*dx,wind*dy).r-.5;
    slope=(gust-lee)*wearDetail;
    let small=mat2x2f(vec2f(.413,-.827),vec2f(.213,1.12));
    let flurry=textureSampleGrad(noise,linearS,small*axes+vec2f(.177,.091)*gust,small*dx,small*dy);
    ripple=(flurry.r-.5)*wearDetail;
    snowNormal+=vec2f(-.78,.63)*slope*.93+(flurry.gb-.5)*.094*close;
   }
   let fleck=(grain0*.61+.39*(fine.a-.5))*close;
   let depth=.551*gust+.365*tone0+.32*ripple+.169*fleck;
   let hard=1.-smoothstep(-.181,.069,depth-.16*slope);
   let cap=k==38||k==80;
   let lawn=k==8||k==28||k==83;
   let paved=((flatGround||k==42||k==44||k==82||k==91)&&abs(localH)<.62)||(k==93&&abs(localH)<1.34);
   var bank=0.;
   if(cap||lawn){
    // The skirt at grade catches dirty spray. The top of a drift is clean.
    let skirt=1.-smoothstep(.025,.282,localH+.149*depth);
    let thin=byEdge*skirt;
    powder=select(mix(.51,.992,smoothstep(-.313,.009,depth-.16*thin)),.989-.113*skirt,cap);
    if(k==83){powder*=smoothstep(-.187,.14,depth+.093*byEdge);}
    compact=clamp(.63*thin+.22*hard+.19*(1.-ng.y),.0,1.);
    sediment=thin*smoothstep(-.11,.155,ripple+.39*tone0-.41*fleck);
   }else if(paved){
    // Cleared paths retain intermittent banks, a grey slushy rim and
    // an irregular wet front. Pressure also breaks up the melt line.
    let windrow=byEdge*(.97+.66*gust)-.29*flow+1.14*depth+.156*fleck-.049;
    let slush=smoothstep(.074,.31,windrow)*(1.-smoothstep(.31,.685,windrow));
    powder=.985*smoothstep(.224,.584,windrow);
    compact=clamp(.92*slush+.31*flow+.16*hard,.0,1.);
    sediment=clamp((.21*byEdge+.79*slush)*(.67+.77*ripple+.49*fleck),.0,1.);
    let hollow=.71*tone0+.49*ripple+.29*tone1+.16*flow+.21*byEdge+.061*fleck;
    let pools=smoothstep(.119,.263,hollow);
    let damp=clamp(.149+.51*pools+.416*slush+.17*flow+.15*byEdge,.0,1.);
    let chalk=(1.-smoothstep(.0,.08,abs(hollow-.095)))*(.17+.58*byEdge+.22*flow);
    albedo*=vec3f(.888,.924,.951)*(1.-.377*damp);
    albedo=mix(albedo,vec3f(.191,.18,.155)*(1.+.36*tone1+.5*fleck),.29*sediment+.123*chalk);
    if(street){
     // Salt dries along the flanks of the tracks, away from standing water.
     let flank=1.-smoothstep(.021,.286,abs(flow-.32));
     let bloom=smoothstep(-.092,.203,.49*gust+.42*ripple+.26*tone0+.25*fleck);
     let salt=(.091+.112*flank)*bloom*(1.-.82*pools)*(1.-.52*flow);
     albedo=mix(albedo,vec3f(.294,.302,.297),salt);
    }
    wet=(.027+.27*damp)*(1.-powder);
    relief*=1.-.34*pools;
    rough=mix(rough,.295,damp);gloss+=.061*damp;
   }else{
    // Box UVs run east and north on top faces. The exposed lip thaws
    // first, while a soft ridge survives just behind it on the lee side.
    let roof=smoothstep(1.43,2.86,localH)*smoothstep(.17,.74,min(sizeST.x,sizeST.y));
    let leeward=smoothstep(-.61,.52,st.x-st.y);
    let d=max(.0,sep+.231*ripple+.28*depth);
    let lip=roof*(1.-smoothstep(.021,.255+.44*footprint,d))*(1.-.62*leeward);
    bank=roof*smoothstep(.026,.281,d)*(1.-smoothstep(.284,.917+.67*gust,d))*(.41+.59*leeward);
    let cover=mix(.24,1.,smoothstep(-.319,.009,depth+.146*bank-.269*lip))*(1.-.28*lip*lip);
    powder=.977*cover*smoothstep(.398,.876,ng.y+.376*depth);
    compact=clamp(.49*(1.-cover)+.36*lip+.167*hard,.0,1.);
    rough=mix(rough,.346,compact);gloss+=.034*compact;
   }
   // Compressed grains scatter less blue light. Keep dry powder diffuse,
   // and reserve smoother highlights for the translucent melt crust.
   if(k==38){
    // Melt and dirt collect around trunks, kerbs and the exposed skirt.
    let trapped=1.-smoothstep(.39,.8,occlusion);
    let rind=1.-smoothstep(.07,.31,localH+.07*ripple);
    let flecks=smoothstep(.42,.755,.5*fine.r+.35*t1.g+.15*t0.b);
    sediment=clamp(sediment+.57*rind+.37*trapped+.34*flecks*(rind+trapped),0.,1.);
    compact+=.18*trapped;
    crust*=.936+.21*ripple-.122*rind;
   }
   let light=clamp(.982+.16*gust+.145*ripple+.19*fleck+.186*slope+.105*bank,.72,1.16);
   crust*=light*(1.-.064*hard);
   crust=mix(crust,vec3f(.428,.494,.568)*light,compact*.72);
   crust=mix(crust,vec3f(.32,.279,.219)*(1.+.42*fleck+.29*ripple),sediment*.46);
   snowNormal+=.174*(fine.gb-.5)*close;
   if(close>0.&&powder>.01&&wearDetail>0.){
    // Reuse only the fine slopes and roughness of the mineral scan.
    // Keep the snow's own colour.
    let turn=mat2x2f(vec2f(.8,.6),vec2f(-.6,.8));
    let grainUV=(turn*axes)*.31+vec2f(.622,.377)+vec2f(.043,.079)*gust;
    let ice=textureSampleGrad(materials,linearS,grainUV,1,(turn*dx)*.31,(turn*dy)*.31);
    let facets=transpose(turn)*(ice.gb-.5);
    let amount=close*wearDetail*(.56+.44*hard);
    snowNormal+=facets*(.49*amount);
    snowRough+=.67*(ice.a-.842)*amount;
    crust*=1.+amount*(.017-.45*dot(facets,facets)+.37*(ice.a-.842));
   }
  }
  albedo=mix(albedo,crust,powder);
  relief=mix(relief,snowNormal,powder);
  rough=mix(rough,clamp(snowRough-.44*compact,.31,.974),powder);gloss=mix(gloss,.018+.059*compact,powder);
 }
 if(m==2.){albedo=select(vec3f(.73,.71,.67),vec3f(.354,.372,.39),plant||glazing||flatGround);rough=.91;gloss=.018;}
 n=normalize(n+select(select(vec3f(relief,0.),vec3f(0.,relief.yx),dir.x>dir.z),vec3f(relief.x,0.,relief.y),top));
 // Integrate subpixel changes to the GGX lobe on curved rails, wet
 // stones and polished frames. Flat panels retain their measured finish.
 let detailVariance=dot(relief,relief)*smoothstep(.002,.038,footprint);
 let variance=min(.028,.14*normalSpread+.042*detailVariance);
 let alpha=rough*rough;
 rough=sqrt(sqrt(min(1.,alpha*alpha+variance)));
 let nv=clamp(dot(n,view),0.,1.);
 let nl=max(0.,dot(sun,n));
 // Opaque surfaces with no incident sunlight have neither a direct
 // diffuse nor a specular lobe. Plants still transmit back-light.
 var vis=0.;var horizon=1.;
 if(nl>0.||plant){
  horizon=surveyHorizon(p,sun);
  if(horizon>0.||plant){vis=cineShadow(p,ng,sun,nearMap,wideMap,nearMatrix,wideMatrix,clampS);}
 }
 let direct=key*nl*vis*horizon;
 let bounce=key*vec3f(.056,.046,.036)*(1.-.62*ng.y)*(.61+.39*occlusion);
 var indirect=(ambient+bounce)*(.33+.67*occlusion)*select(mix(.55,1.,contact),1.,flatGround);
 if(useBake>.5&&p.y<36.&&m!=2.){
  // The baked field is anchored to the campus, not the moving sun camera.
  // Bias the query towards the occupied side of a room or the open street.
  let q=(p.xz+ng.xz*.95+vec2f(204.,176.))/vec2f(432.,456.);
  let margin=min(q,1.-q);
  let blend=smoothstep(.003,.022,min(margin.x,margin.y))*(1.-smoothstep(29.,36.,p.y));
  let probe=diffuseProbe(bounceMap,clampS,q,p.y+ng.y*.375);
  let open=clamp(probe.a,.0,1.);
  let skyFactor=select(.27+.73*open,.49+.51*open,frost);
  let bounced=probe.rgb*mix(.945,.691,zenith)*(.26+.74*occlusion);
  indirect=mix(indirect,indirect*skyFactor+bounced,blend);
  if(isDusk){
   let pool=textureSampleLevel(bounceMap,clampS,vec2f(lightUV.x,(1824.+clamp(lightUV.y,.003,.997)*224.)/2048.),0.);
   let radiance=mix(mix(pool.r,pool.g,smoothstep(0.,4.,p.y)),mix(pool.b,pool.a,smoothstep(10.,20.,p.y)),smoothstep(4.,10.,p.y));
   indirect+=vec3f(1.,.714,.456)*radiance*.249*look.w*(1.-.55*blend)*(1.-smoothstep(20.,32.,p.y))*(.42+.58*occlusion);
  }
 }
 indirect*=materialAO;
 // Cool winter skylight reaches the shaded side of the brick lane. Add
 // diffuse bounce under the eaves, tapering smoothly at the line of trees.
 let laneFill=smoothstep(-183.,-154.,p.x)*(1.-smoothstep(-90.,-65.,p.x))*
              smoothstep(-24.,-8.,p.z)*(1.-smoothstep(14.,24.,p.z));
 let winterBounce=select(0.,laneFill*max(0.,sun.y)*.83,cold&&!plant&&m!=2.);
 if(cold&&m!=2.){
  if(k>=47&&k<=54&&k!=51&&ng.x>.56){
   // Metallic fins read dark through their slots along the east elevation.
   let slot=slats(p.z/.43,.29,texWidth.x/.43);
   albedo*=vec3f(.728,.703,.66)*(.96-.49*slot);
  }
  if(k==6||k==89){
   // Faded facing bricks on the teaching buildings; mineral deposits
   // along the joints scatter more sky light than the red ceramic glaze.
   let clay=smoothstep(-102.,-83.,p.z)*(1.-smoothstep(-2.,12.,p.z));
   let aged=vec3f(dot(albedo,vec3f(.321,.554,.125)));
   albedo=mix(albedo,aged,.19+.168*clay);
  }
  if(k==14&&!frost){
   let track=smoothstep(-160.,-140.,p.x)*(1.-smoothstep(-64.,-48.,p.x));
   let dust=.021+.014*track+.028*(t0.b-.417)+.042*(fine.r-.5);
   albedo=albedo*vec3f(.92,.88,.83)+vec3f(1.,.935,.89)*max(0.,dust);
  }
  if(k==16||k==35){albedo*=mix(vec3f(.93),vec3f(.706,.755,.81),smoothstep(.72,1.85,p.y));}
  if(k==28||k==27){
   // Winter turf lies in low-angle shade behind the south enclosure.
   if(p.x>104.&&p.z>58.){
    albedo+=select(vec3f(.081,.069,.035),vec3f(.04,.043,.045),k==27);
   }
  }
 }
 var col=albedo*(indirect*(1.+vec3f(1.21,1.,.78)*winterBounce)+direct);
 if(cold&&m!=2.&&p.x>99.&&p.z>67.&&(k==27||k==28)){
  let blades=1.-smoothstep(.28,.76,nv);
  col+=sky*vec3f(.057,.047,.059)*blades*(1.+.66*(t0.g-.5)+.43*(t1.r-.5));
 }
 if(plant){
  col+=albedo*key*(.06+.51*pow(max(.0,sunlight),3.))*(.19+.81*vis);
 }
 let halfDir=normalize(view+sun);
 let nh=max(.0,dot(n,halfDir));let rs=max(.008,rough*rough*rough*rough);
 let divisor=(1.+nh*nh*(rs-1.));
 let fres=gloss+(1.-gloss)*pow(1.-nv,5.);
 let spec=rs/(3.1416*divisor*divisor);
 let masking=(rough+1.)*(rough+1.)*.125;
 let specular=fres*spec*nl/(4.*mix(nv,1.,masking)*mix(nl,1.,masking)+.001);
 col+=key*vis*horizon*min(specular,1.95)*.48;
 // Broad, rough sky reflection on dry aggregate and honed stone.
 // Scale its grazing response by exposure to the sky and compression.
 if((street||walk||k==16||k==35)&&m!=2.){
   let sheen=pow(1.-nv,3.);
   let roughF=(.75-.48*rough)*(.82+.36*fine.a);
   let gate=occlusion*(1.-wet)*select(.41,1.,top);
   col+=sky*(.009+.052*sheen)*roughF*gate;
 }
 let r=reflect(-view,n);
 if(hardware&&m!=2.){
   // Neutral reflected sky over a darker, rough ground hemisphere. The
   // steep transition gives even a very thin handrail a moving highlight.
   let fromSky=smoothstep(-.29-rough*.22,.17+rough*.26,r.y);
   let dim=vec3f(.133,.119,.107)*(ambient+key*.147);
   let sheen=mix(dim,sky*vec3f(.86,.88,.97)+key*.079,fromSky);
   let stripe=pow(1.-abs(r.y),10.)*(1.-rough);
   col+=sheen*(.18+.52*fres+.55*stripe)*(.45+.55*occlusion);
   if(k==96){
    let spot=pow(max(0.,dot(r,normalize(vec3f(.35,.79,.17)))),12.);
    col+=vec3f(.48,.54,.58)*look.w*(.086+.34*stripe+.75*spot);
   }
 }
 if((glazing||k==13||wet>.001||k==56)&&m!=2.){
   let env=skyRadiance(environment,skyFilter,r,sun,select(1.26,2.72,wet>.0));
   let around=atan2(r.z,r.x);
   let h=hash2(vec2f(floor(19.*around),1.));
   let skyline=.028+.17*h-min(.29,p.y*.008);
   let sil=smoothstep(skyline-.034,skyline+.014,r.y);
   let angularWidth=footprint/max(.1,dist);
   let strip=slats(around*56.-.945,.055,angularWidth*56.);
   let trans=slats((r.y+p.y*.009)*43.-.955,.045,(angularWidth+.009*texWidth.y)*43.);
   let city=vec3f(.27,.312,.369)*(.35+.329*h+.29*max(trans,strip));
   var reflectance=mix(city*(ambient+.21*key),min(vec3f(4.),env),sil);
   reflectance*=.618+.382*smoothstep(-.23,.014,r.y);
   if(frost&&wet>.0){reflectance=mix(.58*ambient,env,smoothstep(-.07,.39,r.y));}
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
    let dim=select(look.w,.219,m==4.);
    col=windowGlass(p,normalize(n0),view,st,sizeST,texWidth,dist,zone,tint.rgb,indirect+.14*direct,reflectance,dim);
    if(glassDust>0.){
      let mask=(1.-smoothstep(.21,1.75,footprint))*age;
      col=mix(col,vec3f(.187,.179,.154)*(indirect+direct*.37),glassDust*mask);
    }
    if(region&&p.y<5.1&&abs(p.x-100.6)<2.){fill+=vec3f(.098,.189,.17)*dim*(.16+.9*hash);}
   }else if(k==13){
    let distortion=t1.g-.5;
    col=mix(vec3f(.04,.12,.142)*indirect,reflectance,.38+.52*(1.-nv))*(1.+.26*distortion);
   }else if(k==56){col=albedo*(indirect+direct)+reflectance*(.062+.38*albedo)+.05*direct;}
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
  // West gable of 88 is south of the street-light atlas. Light the
  // masonry behind the blue vertical lettering, not the lettering itself.
  if(abs(p.x-173.018)<.123&&p.z>331.7&&p.z<340.62&&ng.x<-.75&&(k==6||k==10||k==1||k==67)){
   let u=(p.z-333.94)*.207;
   let v=(p.y-6.59)*.118;
   let wash=.512/(1.+.473*u*u+.786*v*v);
   col+=albedo*vec3f(1.,.94,.82)*wash;
  }
  // ICB north lobby. The glazed drum is continuous over two levels.
  // Replace random office lights here with a single recessed space: one
  // projected back wall, a luminous ceiling and chairs inside the doors.
  if(p.x>164.&&p.x<242.&&p.z>246.&&p.z<291.){
   let across=p.x-206.62;
   let zFace=p.z-263.;
   let h=p.y+.54;
   if(k==21&&abs(across)<7.92&&zFace>-.34&&zFace<2.16&&h<7.79){
    let recede=1.74/max(.43,-view.z);
    let u=across-view.x*recede;
    let v=h-view.y*recede;
    let gridX=abs(fract((u+.64)/1.28)-.5)*1.28;
    let outer=abs(across);
    let inner=abs(u);
    let panel=1.-smoothstep(.033,.065,gridX);
    let edge=smoothstep(6.9,9.6,inner);
    let door=1.-smoothstep(.05,.097,abs(inner-2.75));
    let frame=max(door,panel*.42);
    let stripe=1.-smoothstep(.068,.114,abs(v-3.47));
    let flanks=smoothstep(2.13,2.22,inner);
    let notice=flanks*(1.-smoothstep(5.25,5.33,inner))*(1.-smoothstep(.651,.726,abs(v-2.58)));
    let woodwork=smoothstep(.06,.113,abs(fract((u-.27)/1.73)-.5));
    let floorLight=.92+.26*smoothstep(1.6,3.94,v);
    // Noticeboards and the recessed central doors lie behind the mullions.
    let board=abs(fract((u+.527)/1.47)-.5);
    let margin=1.-smoothstep(.41,.424,board);
    let imageTop=1.-smoothstep(.34,.39,abs(v-2.669));
    let flood=exp(-.157*u*u-.58*(v-2.076)*(v-2.076));
    let edgeLight=.12+.68*step(.31,fract(u*.48));
    var lobby=vec3f(.49,.441,.332)*floorLight*(1.-frame*.64)*(1.-stripe*.69);
    lobby+=vec3f(.148,.129,.076)*woodwork+vec3f(.882,.7,.154)*flood;
    let noticeTint=vec3f(.112,.219,.363)*(.55+.67*edgeLight);
    let strokes=step(.5,fract(v*12.41))*step(.027,board)*step(board,.33);
    lobby=mix(lobby,vec3f(.824,.728,.548)*(1.-strokes*.41),notice*margin);
    lobby=mix(lobby,noticeTint,notice*margin*imageTop);
    let yellow=(1.-smoothstep(.838,.91,abs(u-.489)))*step(v,2.81)*step(1.43,v);
    lobby=mix(lobby,vec3f(1.44,.989,.256),yellow*.79);
    let frameSide=step(inner,5.86)*step(3.67,inner);
    let upright=1.-smoothstep(.086,.118,abs(inner-5.7));
    let casing=1.-smoothstep(.128,.156,abs(inner-1.491));
    let jamb=max(max(frameSide*panel,upright),max(casing,door));
    lobby=mix(lobby,vec3f(.114,.108,.089),jamb*.75);
    let floorZone=1.-smoothstep(.968,1.01,v);
    lobby=mix(lobby,vec3f(.476,.426,.311)*(.74+.26*flood),floorZone);
    let band=smoothstep(4.09,4.19,h)*(1.-smoothstep(5.63,5.67,h));
    let piers=1.-smoothstep(.112,.212,abs(inner-6.15));
    lobby=mix(lobby,vec3f(.412,.363,.258)*(1.-piers*.67),band);
    let soffit=smoothstep(5.74,6.01,h);
    let louvre=.88+.112*cos(u*32.)*(1.-smoothstep(.015,.102,footprint));
    let downlight=abs(fract(u*.476)-.5)*2.1;
    let spot=1.-smoothstep(.046,.124,length(vec2f(downlight,2.*(v-7.76))));
    lobby=mix(lobby,vec3f(.334,.281,.183)*louvre+vec3f(2.6,2.49,1.94)*spot,soffit);
    // A second, nearer projection gives the seats and desk parallax.
    let nearU=across-.63*recede*view.x;
    let nearV=h-.63*recede*view.y;
    let chair=abs(fract((nearU-.25)/1.11)-.5)*1.11;
    let seat=1.-smoothstep(.037,.061,abs(nearV-1.46));
    let back=1.-smoothstep(.119,.156,abs(nearV-1.782));
    let leg=1.-smoothstep(.016,.033,abs(chair-.236));
    let uprightSeat=leg*step(nearV,1.881);
    let legs=uprightSeat;
    let solid=max(seat,back*.961)*(1.-smoothstep(.241,.276,chair));
    let rail=max(legs,seat*(1.-smoothstep(.243,.315,chair)));
    let ink=max(solid,rail);
    let row=smoothstep(1.32,1.45,abs(nearU))*(1.-smoothstep(5.62,5.78,abs(nearU)))*step(.982,nearV);
    let desk=(1.-smoothstep(.028,.051,abs(nearV-1.721)))*step(abs(nearU+3.04),1.56);
    let post=(1.-smoothstep(.032,.064,abs(abs(nearU+3.04)-1.308)))*step(nearV,1.72)*step(1.,nearV);
    let screen=(1.-smoothstep(.26,.291,abs(nearV-1.986)))*step(abs(nearU+3.24),.401);
    let furniture=max(row*ink,max(max(desk,post),screen*.77));
    lobby=mix(lobby,vec3f(.036,.031,.029),furniture*.97);
    let twoEnds=smoothstep(4.52,4.57,outer)*(1.-smoothstep(6.71,6.88,outer));
    let tile=fract(across*.77);
    let banner=band*twoEnds*step(.1,tile)*step(tile,.921);
    let sceneTone=.37+.4*step(4.93+.195*cos(6.12*across),h)+.236*smoothstep(.19,.28,tile);
    lobby=mix(lobby,vec3f(.221,.298,.462)*sceneTone,banner*.97);
    let edgeFall=1.-.48*smoothstep(5.3,8.4,outer);
    let dim=1.-.39*smoothstep(.614,1.,1.-abs(view.z));
    fill=lobby*(1.-.58*edge)*edgeFall*dim*.74;
   }
   let entry=exp(-.0051*across*across-.038*(zFace+1.8)*(zFace+1.8));
   let steps=exp(-.58*abs(h-1.03))*entry;
   let wall=exp(-.029*(p.x-175.4)*(p.x-175.4)-.0075*(p.z-270.2)*(p.z-270.2));
   let garden=exp(-.882*abs(zFace+3.91));
   col+=albedo*(vec3f(.272,.228,.155)*steps+vec3f(.14,.138,.123)*wall+vec3f(.052,.048,.037)*garden);
  }
  // The west side of the arena has recessed glazing below the light fins.
  if(p.x> -70.&&p.x<18.&&p.z>122.&&p.z<363.){
   if(k==56){
    let enamel=pow(tint.rgb,vec3f(2.2));
    let rim=1.-smoothstep(.21,.74,abs(dot(n,view)));
    fill=enamel*(3.13+rim*.935)+vec3f(.018);
    if(tint.r<.21&&tint.g<.21){fill=vec3f(.035,.053,.117)+vec3f(1.28,1.47,2.018)*rim;}
   }
   if(p.x>5.06&&p.x<11.11&&p.z>139.&&p.z<235.){
    let d=fract((p.z-139.)/4.);
    let bay=1.-smoothstep(.025,.974,d);
    if(k==53&&ng.x<-.57){
     let h=p.y-7.46-1.65*step(187.,p.z);
     let fall=1.-.51*smoothstep(.0,24.,h);
     let fluting=1.+.073*cos(p.y*11.22);
     let arch=exp(-.18*abs(h-.58))*bay;
     let wash=(.044+.794*bay+.27*arch)*fall*fluting;
     col+=albedo*vec3f(1.,.92,.768)*wash;
    }
    if(p.y<9.19){
     let distZ=4.*min(d,1.-d);
     let beam=exp(-distZ*distZ/(.255+.17*max(.0,p.y))-.175*abs(p.y-1.3));
     let spread=.37*exp(-.46*abs(p.y-6.59));
     if(k==21||k==15||k==2){
      fill*=.041;
      col*=.269;
     }
     col+=albedo*vec3f(.98,.879,.661)*(1.34*beam+spread+.035);
    }
   }
   if(abs(p.z-187.31)<4.28&&abs(p.x-1.36)<2.91&&p.y<6.1){
    let beam=max(0.,dot(n,normalize(vec3f(-.72,.508,.399))));
    let side=max(0.,dot(n,normalize(vec3f(.98,.07,-.83))));
    col+=albedo*(vec3f(1.16,.915,.598)*(.049+.554*beam)+vec3f(.412,.501,.617)*side);
    if(k==102){col+=albedo*vec3f(1.31,.995,.635)*(.27+.64*beam+.21*side);}
   }
   if(p.y<12.5){
    let south=exp(-.013*(p.z-243.21)*(p.z-243.21));
    let aisle=abs(p.x+20.81);
    let cols=6.54*abs(fract((aisle+3.27)/6.54+.5)-.5);
    let stop=(1.-smoothstep(10.8,19.,aisle))*south;
    let canopy=exp(-.24*abs(p.y-2.4)-.053*cols*cols)*stop;
    let porch=exp(-.025*(p.z-230.32)*(p.z-230.32)-.006*(p.x+25.31)*(p.x+25.31));
    let road=exp(-.0058*(p.x+54.91)*(p.x+54.91))*(.46+.367*cos((p.z-216.13)*.3533));
    let promenade=exp(-.013*(p.x+1.11)*(p.x+1.11))*smoothstep(251.,262.,p.z)*(.425+.283*cos((p.z-268.22)*.728));
    let site=1.-smoothstep(5.,12.,p.y);
    col+=albedo*(vec3f(.606,.407,.198)*canopy+vec3f(.134,.124,.113)*(porch+road+promenade)*site);
   }
  }
  // Reflected street lighting on the parked cars, bike shelter and lower storeys.
  if(p.x>198.&&p.x<245.&&p.z>152.&&p.z<249.&&p.y<18.){
   let aisle=exp(-.0075*(p.x-216.22)*(p.x-216.22));
   let gap=abs(fract((p.z-175.26)/18.82+.5)-.5)*18.82;
   let arc=exp(-.024*gap*gap);
   let lamps=(.046+.192*arc)*(1.-smoothstep(2.3,10.1,p.y));
   let redWall=exp(-.014*(p.z-169.26)*(p.z-169.26)-.01*abs(p.x-229.12));
   let rise=exp(-.004*(p.x-225.31)*(p.x-225.31));
   col+=albedo*(vec3f(.862,.91,.962)*lamps*aisle+vec3f(.21,.168,.129)*redWall*rise);
  }
  // BLD-01. Local facade washers and pedestal spots west of the lamp atlas.
  if(p.x > -290. && p.x < -169. && p.z>364.7 && p.z<386.){
   let dx=abs(p.x+223.31);
   let y=p.y+.407;
   if(dx<3.6&&abs(p.z-381.15)<2.8&&y>-.22){
    let spread=abs(fract(dx/1.33+.5)-.5)*1.33;
    let beams=exp(-spread*spread*5.5/(.19+y*.37));
    let sculpt=.055+.633*max(0.,dot(n,normalize(vec3f(1.03,.596,.69))));
    col+=albedo*vec3f(1.,.94,.808)*(sculpt+beams*.34)*(.42+.49*smoothstep(.7,4.,y));
   }
   if(k==21&&p.z<370.58){fill*=vec3f(.29,.74,1.45);}
   if(p.z>374.&&p.z<381.&&p.x< -234. && p.x> -246.){
    col+=albedo*vec3f(.083,.071,.061);
   }
   if(p.z<370.58&&!glazing&&k!=7&&k!=16){
    let tower=1.-smoothstep(8.34,8.92,dx);
    let band=abs(y-mix(15.8,19.97,tower));
    let ledge=exp(-band*1.97)+tower*exp(-abs(y-15.79)*2.49);
    let spacing=mix(3.281,3.322,smoothstep(.1,2.,p.x+223.31));
    let side=spacing*abs(fract((dx-8.25)/spacing+.5)-.5);
    let pillar=3.06*abs(fract(dx/3.06)-.5);
    let down=exp(-.59*abs(y-7.41)-pillar*pillar*2.62);
    let up=exp(-.38*abs(y-.49)-side*side*1.83);
    let faceLight=.021+ledge*.49+mix(.74*up,.079+down*.71,tower);
    let canopy=tower*exp(-abs(y-8.13)*1.86);
    col+=albedo*vec3f(1.,.795,.498)*(faceLight+canopy*.34)*(.45+.55*max(0.,n.z));
   }
  }
  let gradeRise=3.42*smoothstep(110.,651.,-p.z);
  let groundLight=map.g*exp(-max(p.y-gradeRise-.42,.0)*.396)*select(1.,.62+.28*zenith,k==38);
  let lane=1.-smoothstep(10.,17.,abs(p.x+161.));
  let coldPool=lane*smoothstep(-168.,-156.,p.z)*(1.-smoothstep(-110.,-107.,p.z));
  col+=mix(vec3f(1.09,.704,.409),vec3f(.476,.608,.702),coldPool)*albedo*groundLight*mix(1.17,1.68,coldPool)*occlusion;
  if(!capture&&k!=22&&k!=11){
   let reflectivity=select(albedo,min(albedo,vec3f(.088)),glazing);
   col+=streetRadiance(cracks,p,n,view,reflectivity,rough,gloss,occlusion,wet);
  }
  // Saturated diffusers use the lantern material without the warm-white
  // core. Red rings sit below the hanging lamps, green above the canopy.
  if(k==22&&tint.r>2.3*max(tint.g,tint.b)){
   fill=select(vec3f(1.41,.054,.012),vec3f(9.82,.062,.023),p.y<1.4);
  }else if(k==22&&p.y>3.1&&tint.g>tint.r*1.84){
   fill=vec3f(.32,1.86,.504);
  }else if(k==22&&p.y>3.1){
   let lens=1.-smoothstep(.035,.148,footprint);
   let panel=fract(st*vec2f(5.,6.))-.5;
   let cells=1.-smoothstep(.17,.48,length(panel));
   let power=mix(.89,.082+1.91*cells,lens);
   fill+=vec3f(1.,.796,.567)*power*select(.68,8.6,ng.y<-.72);
  }else if(k==11||k==19||k==22||k==30||k==55){fill+=select(vec3f(6.9,4.45,2.25),vec3f(8.,9.,10.),k==30)*select(1.,4.,k==22||k==11);}
  if(region){
   let depth=abs(p.z-36.4);let shaft=min(depth,abs(p.z+31.92));
   if(p.x<80.&&shaft<3.24&&p.y>5.38){col+=vec3f(.137,.169,.185)*smoothstep(.06,.96,fract((p.y-5.3)/3.075))*(1.-smoothstep(1.4,3.24,shaft));}
   if(p.y<4.9&&p.z< -18.&&p.x<99.&&tint.b>tint.r*1.38){fill+=vec3f(.016,.285,.71)*smoothstep(.23,.53,tint.b);}
  }
  if(abs(p.z+40.)<1.51&&p.x> -30.&&p.x<54.&&k==1&&abs(ng.x)>.58&&sizeST.x>.25){
   col+=vec3f(.56,.363,.137)*pow(max(.0,cos(p.y*1.54)),5.)*(.269+.731*abs(ng.x));
  }
  // West lane. The lamp texture ends before the cross street. Continue the
  // measured row analytically and fade the pools out at the street corners.
  if(p.x < -59. && p.x > -518. && p.z>77. && p.z<151. && p.y<19.){
    let poolX=abs(fract((p.x+75.25)/17.65+.5)-.5)*17.65;
    let poolZ=p.z-125.83;
    let span=smoothstep(-503.,-481.,p.x)*(1.-smoothstep(-75.,-59.,p.x));
    let beam=exp(-.0129*poolZ*poolZ)*(.089+.99*exp(-.027*poolX*poolX))*(1.-smoothstep(2.2,10.7,p.y));
    let broad=exp(-.006*(p.z-122.15)*(p.z-122.15));
    let down=clamp(dot(n,normalize(vec3f(.14,1.,-poolZ*.137))),0.,1.);
    let strip=exp(-.012*(p.x+140.2)*(p.x+140.2)-.008*(p.z-96.)*(p.z-96.));
    let entry=exp(-.021*(p.x+391.54)*(p.x+391.54)-.018*(p.z-136.)*(p.z-136.));
    let hut=exp(-.118*(p.x+428.)*(p.x+428.)-.035*(p.z-122.)*(p.z-122.));
    let portal=exp(-.031*(p.x+496.8)*(p.x+496.8)-.018*(p.z-122.)*(p.z-122.));
    col+=albedo*vec3f(1.,.859,.599)*((.208+.792*down)*beam+.084*broad)*span;
    col+=albedo*vec3f(.876,.93,1.)*(.53*strip+.63*entry+.83*hut+.71*portal)*(1.-smoothstep(3.5,10.,p.y));
    if(k==17){
      let nearby=span*smoothstep(96.,115.,p.z)*(1.-smoothstep(137.,151.,p.z))*(1.-smoothstep(13.,19.,p.y));
      fill*=1.-.74*nearby;
      col*=1.-.78*nearby;
    }
    if(k==22 && tint.g>tint.r*1.42){fill=vec3f(.127,3.86,1.19);}
    if(k==21){
      fill=mix(fill,vec3f(.57,.703,.827),.554);
      if(p.x > -158. && p.x < -123. && p.z<106.){fill*=vec3f(.48,.61,.82)*(.85+.13*cos(p.x*6.8));}
    }
    if(k==14 || k==4 || k==1){
      let r=abs(fract((p.x+73.1)/7.35+.5)-.5)*7.35;
      let dapple=pow(max(0.,.49+.51*sin((p.x-.26*p.z)*3.14+sin(p.z*4.7+p.x)*.82)),2.);
      let shade=exp(-2.3*r*r)*(.18+.117*dapple);
      col*=1.-shade*broad*span;
    }
  }
  if(p.x > -67. && p.x< -42. && p.z>62. && p.z<155. && p.y<5.){
    let verge=smoothstep(-67.,-62.,p.x)*(1.-smoothstep(-48.,-42.,p.x))*smoothstep(62.,76.,p.z)*(1.-smoothstep(101.,151.,p.z));
    col+=albedo*vec3f(.514,.476,.365)*(.35+.27*cos((p.z-81.7)*.312))*verge*(1.-smoothstep(2.,5.,p.y));
  }
  // The three retractable posts along the residential lane carry red rings.
  if(abs(p.x)<3.3 && abs(p.z-346.71)<4. && p.y<1.6){
   if(k==22){fill=vec3f(11.3,.087,.034);}
   let u=abs(p.x-2.27*round(p.x/2.27));
   let v=p.z-346.71;
   if(ng.y>.5){col+=vec3f(.31,.006,.003)*exp(-8.*u*u-.344*v*v);}
  }
  col=mix(passiveLight,col,look.w);
  fill=mix(constantFill,fill,look.w);
 }
 if(m!=2.&&isDusk&&p.x> -188.&&p.x< -122.&&p.z> -186.&&p.z< -105.){
  let d=p-vec3f(-166.76,3.92,-147.25);
  let upper=smoothstep(3.4,6.1,p.y);
  let college=1.-smoothstep(-166.,-164.,p.x);
  let hallGlass=smoothstep(-168.,-166.5,p.x)*(1.-smoothstep(-153.,-152.,p.x))*(1.-smoothstep(2.33,2.68,abs(p.z+114.68)));
  // The bridge is enclosed. Low-level illumination grazes the reveals but
  // cannot reach the top of the outer shell or the upper dormer windows.
  col*=mix(vec3f(1.),vec3f(.73,.68,.583),look.w*upper*max(college,hallGlass));
  let along=max(0.,abs(d.z)-2.78);
  let spill=exp(-.473*(along*along+abs(d.x)*1.46+abs(d.y)*1.51));
  let coldLamp=vec3f(.87,.971,1.);
  let canopy=1.-smoothstep(2.45,4.31,abs(d.x-1.35));
  let foyer=canopy*exp(-.065*pow(max(0.,abs(d.z)-6.4),2.));
  let foot=p.xz-vec2f(-160.265,-114.68);
  let overpass=exp(-.063*dot(foot,foot))*(1.-smoothstep(4.21,4.69,p.y));
  let under=1.-smoothstep(1.99,3.4,abs(foot.y));
  // Downlights, spill on the brick returns and a light falloff along the
  // road. Keep the glazing in shadow under the bridge head.
  let endWall=exp(-.64*abs(abs(foot.x)-6.69)-.22*abs(p.y-2.69));
  let streetPool=exp(-.035*(d.x-7.42)*(d.x-7.42)-.021*(d.z+1.23)*(d.z+1.23));
  let marquee=exp(-.021*(p.x+147.)*(p.x+147.)-.052*(p.z+144.4)*(p.z+144.4));
  let redWash=exp(-.029*(p.x+154.7)*(p.x+154.7)-.027*(p.z+146.7)*(p.z+146.7));
  let redPaving=vec3f(.818,.352,.158)*marquee+vec3f(.914,.259,.111)*redWash;
  let approach=exp(-.083*abs(foot.x+1.)-.071*abs(foot.y+12.));
  let paving=1.-smoothstep(.49,1.78,p.y);
  let underLighting=coldLamp*(1.23*under*endWall+.72*overpass);
  let pathLighting=vec3f(1.123,.967,.874)*streetPool+.136*approach+redPaving;
  col+=look.w*albedo*(underLighting+paving*pathLighting*mix(.12,1.,max(0.,ng.y)));
  if(street&&paving>.0){
   let glint=vec3f(.065,.053,.048)*streetPool+.06*redPaving;
   col+=look.w*glint*(.27+.69*occlusion)*(.437+1.03*fine.r+.44*(t1.g-.5))*paving;
  }
  let stage=(p-vec3f(-149.4,2.32,-140.1))*vec3f(.13,.239,.224);
  let across=exp(-.57*dot(stage,stage))*smoothstep(-156.,-153.,p.x);
  let pool=vec3f(1.,.032,.064)*(spill*.624+across*1.19);
  // The underside is brushed metal, largely shaded by its own rim.
  if(k==96&&abs(d.z)<8.18&&p.y>4.151&&p.y<5.15){
   let lamp=length(vec2f(d.x-2.02,fract(d.z/2.502+.5)*2.502-1.251));
   col=col*vec3f(.204,.195,.193)+look.w*coldLamp*.54*exp(-lamp*5.7);
  }
  let stageWash=exp(-.072*abs(p.x+141.)-.124*abs(p.z+138.)-.16*abs(p.y-10.));
  col+=albedo*vec3f(.313,.328,.261)*look.w*stageWash;
  if(k==6&&p.y>5.&&p.x> -154.){
   col+=albedo*vec3f(.114,.109,.097)*look.w*exp(-.183*abs(p.z+136.79));
  }
  if(k==6&&abs(foot.x)<8.&&p.y<5.&&p.z< -108.){
    col+=.122*coldLamp*albedo*look.w*approach;
  }
  let interior=smoothstep(-175.17,-173.,p.x)*(1.-smoothstep(-167.13,-166.76,p.x))*(1.-smoothstep(7.95,8.16,abs(d.z)))*(1.-smoothstep(4.52,4.91,p.y));
  let gate=select(.062,1.29,p.x< -166.96&&abs(d.z)<8.&&d.y<.747);
  col+=look.w*albedo*coldLamp*interior*(.67+.638*max(0.,n.y));
  col+=look.w*albedo*(pool+coldLamp*(gate*foyer+.12*overpass+.088*foyer*clamp(2.-p.y,0.,1.)));
  if(k==21&&abs(d.z)<8.&&p.y<4.75){fill=mix(fill,coldLamp*(.16+.81*fine.g)*look.w,.73);}
  if(k==95){fill+=albedo*coldLamp*look.w*.56;}
  if((k==96||k==97)&&abs(d.z)<8.3&&abs(d.x)<5.){
   // Reflect the actual LED glyph mask across the underside and the riser.
   let vertical=select(1.11,3.15,k==97);
   let direction=reflect(-view,ng);
   let atBoard=d+direction*min(12.,abs(d.x)/max(.09,abs(direction.x)));
   let q=vec2f(.5-atBoard.z/5.112,.5-atBoard.y/1.58);
   let uvLED=vec2f(0.,.75)+(.018+.964*clamp(q,vec2f(0.),vec2f(1.)))*vec2f(1.,.25);
   let glow=textureSampleLevel(markings,linearS,uvLED,select(6.52,6.89,k==97)).r;
   let within=1.-smoothstep(.37,.615,max(abs(q.x-.5),abs(q.y-.5)));
   let redMask=max(.0,glow-.061);
   let mask=within*redMask*exp(-.268*vertical*abs(d.x));
   let film=select(1.-smoothstep(1.19,2.39,abs(d.x)),1.,k==97);
   col=mix(col,col*vec3f(.92,.521,.448),film*within*look.w);
   col+=look.w*vec3f(1.,.001,.0008)*mask*select(25.76,1.54,k==97)*film;
  }
  if(k==97){
   col*=vec3f(.57,.65,.77);
   let lobe=pow(max(0.,cos((p.z+147.25)*3.14)),22.);
   col+=coldLamp*foyer*look.w*.073*lobe*exp(-.35*abs(p.x+165.));
  }
  if(k==93&&p.y<1.&&abs(d.z)<8.){
   col*=vec3f(.598,.643,.712);
  }
 }
 // @westShade
 return vec4f(aerial(col+fill,dist,sunlight,key,sky,look,climate),dist);
}
// A sun-facing layer of warm haze and a cooler, diffuse extinction colour
// on the opposite side. Derive both from the same rig as the surfaces.
fn aerial(light:vec3f,dist:f32,mu:f32,key:vec3f,sky:vec3f,look:vec4f,climate:vec4f)->vec3f{
 let depth=max(.0,dist*look.z);
 let toward=pow(max(.0,mu),7.);
 let warm=look.y*(1.-climate.z);
 let haze=1.-exp(-(.071*depth+.129*depth*depth));
 let ambient=mix(sky*vec3f(1.18,1.21,1.12),vec3f(.356,.284,.393),warm*.63);
 let air=ambient*(1.-.41*climate.z)+vec3f(.178,.088,.038)*toward*warm;
 let shaft=key*(.00075+.017*toward*min(depth,1.35));
 return max(vec3f(0.),mix(light+shaft,air,haze));
}
fn diffuseLayer(atlas:texture_2d<f32>,s:sampler,q:vec2f,id:f32)->vec4f{
 let uv=clamp(q,vec2f(.004),vec2f(.996));
 let pack=textureSampleLevel(atlas,s,vec2f(uv.x,(uv.y+id)*(152./2048.)),0.);
 return vec4f(pack.rgb*pack.rgb*1.05725,pack.a);
}
fn diffuseProbe(atlas:texture_2d<f32>,s:sampler,q:vec2f,y:f32)->vec4f{
 let level=clamp((sqrt(1.1236+.76*max(0.,y-.65))-1.06)/.38,0.,10.999);
 return mix(diffuseLayer(atlas,s,q,floor(level)),diffuseLayer(atlas,s,q,floor(level)+1.),fract(level));
}
// @lamps
// @horizon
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
// The unresolved limit of repeated narrow slats is their duty cycle.
fn slats(phase:f32,halfWidth:f32,pix:f32)->f32{
 let d=abs(fract(phase+.5)-.5);
 return mix(coverage(d,halfWidth,pix),2.*halfWidth,smoothstep(.44,.96,pix));
}
fn skyRadiance(env:texture_2d<f32>,s:sampler,r:vec3f,sun:vec3f,lod:f32)->vec3f{
 let x=r.x*sun.x+r.z*sun.z;
 let y=r.z*sun.x-r.x*sun.z;
 let u=.5+atan2(y,x)/6.2831853;
 let v=(asin(clamp(r.y,-1.,1.))+.12)/1.7;
 return textureSampleLevel(env,s,vec2f(u,v),lod).rgb;
}
// All distances inside the window are in metres. Project the pixel footprint
// onto each layer before filtering, including the almost edge-on ceiling.
fn paneBox(q:vec2f,halfSize:vec2f,pixel:vec2f)->f32{
 return coverage(abs(q.x),halfSize.x,pixel.x)*coverage(abs(q.y),halfSize.y,pixel.y);
}
fn paneStep(x:f32,pixel:f32)->f32{
 return clamp(.5+x/max(.0001,pixel),0.,1.);
}
fn windowRoom(q:vec2f,extent:vec2f,ray:vec2f,px:vec2f,eyeDepth:f32,along:f32,
              id:vec2f,day:vec3f,lamp:vec3f,style:i32)->vec3f{
 let fabric:f32=hash2(id+vec2f(5.74,8.52));
 let decor:f32=hash2(id+vec2f(4.57,21.84));
 let openPlan:bool=(extent.x<.71&&style!=17)||style==2||style==25;
 let sill:f32=select(.78,.105,extent.y>1.28||style==25);
 let h:f32=2.*extent.y+sill+.23;
 let origin:vec2f=vec2f(q.x,q.y+extent.y+sill);
 let width:f32=select(max(1.89+.71*decor,extent.x+.39),30.,openPlan);
 let depth:f32=4.36+decor*2.38;
 let horizontal:f32=select(q.x,along,openPlan);
 let bounce:vec3f=day*vec3f(.158,.177,.194)+lamp;
 var room:vec3f=bounce*(.47+.22*decor);
 let fineRoom:f32=1.-smoothstep(.104,.36,max(px.x,px.y));
 if(fineRoom>0.){
   // Intersect the sight line with the side walls, rear wall and both slabs.
   let slope:vec2f=max(vec2f(.0001),abs(ray));
   let side:f32=(width-sign(ray.x)*origin.x)/slope.x;
   let slab:f32=select(origin.y,h-origin.y,ray.y>0.)/slope.y;
   let z:f32=min(depth,min(side,slab));
   let at:vec2f=vec2f(horizontal,origin.y)+ray*z;
   let fp:vec2f=px*(1.+z/eyeDepth);
   let level:f32=clamp(at.y/h,0.,1.);
   let coat:vec3f=mix(vec3f(.83,.854,.841),vec3f(1.,.889,.722),fabric);
   var inside:vec3f=coat*bounce;
   if(slab<min(side,depth)){
     let floorPx:vec2f=vec2f(fp.x+slope.x*fp.y/slope.y,fp.y/slope.y);
     let grid:f32=max(slats(at.x/.60,.007,floorPx.x/.60),slats(z/.60,.007,floorPx.y/.60));
     if(ray.y>0.){
       // Suspended LED panels with a narrow unlit aluminium surround.
       let pitch:vec2f=vec2f(2.4,1.8);
       let local:vec2f=abs(fract(vec2f(at.x,z)/pitch+vec2f(.5,.03))-.5)*pitch;
       let fixture:f32=paneBox(local,vec2f(.606,.154),floorPx);
       let tube:f32=paneBox(local,vec2f(.577,.118),floorPx);
       let halo:f32=1./(1.+local.x*local.x*2.2+local.y*local.y*6.);
       inside*=.719+.361*halo-.29*grid-.55*fixture;
       inside+=(lamp*5.4+day*.096)*tube;
     }else{
       inside*=.182+.127*smoothstep(.32,2.8,z)-.046*grid;
     }
   }else{
     // Painted skirting, recessed doorway and a chalkboard or bookcase.
     let returnWall:bool=side<depth;
     let wallX:f32=select(at.x,z-2.8,returnWall);
     let u:f32=fract((wallX+.7*decor)/4.37+.5)*4.37-2.185;
     let wallPx:vec2f=select(fp,vec2f(fp.x,fp.y*slope.x+slope.y*fp.x)/slope.x,returnWall);
     let door:f32=paneBox(vec2f(u-1.52,at.y-1.08),vec2f(.436,1.08),wallPx);
     let lite:f32=paneBox(vec2f(u-1.52,at.y-1.64),vec2f(.287,.339),wallPx);
     let board:f32=paneBox(vec2f(u+.54,at.y-1.56),vec2f(1.19,.548),wallPx);
     let casework:f32=paneBox(vec2f(u+.54,at.y-1.07),vec2f(.941,1.07),wallPx);
     let shelves:f32=slats(at.y/.351,.056,wallPx.y/.351);
     let books:f32=.34*slats(u*9.74,.21,wallPx.x*9.74)+.16*slats(u*13.1,.26,wallPx.x*13.1);
     let fittings:f32=select(.636*board,(.435+books-.31*shelves)*casework,decor>.48);
     let cove:f32=1.-smoothstep(.03,.282,h-at.y);
     let pool:f32=.776+.17*cos(2.88*u)*level-.24*cove;
     let base:f32=1.-smoothstep(.017,.247,at.y);
     inside*=mix(.377,.892,level)*pool*select(1.,.673,returnWall)*(1.-.62*base);
     inside*=1.-.58*door-.24*lite-fittings;
     if(decor<=.48){
       inside+=bounce*.178*paneBox(vec2f(u+.54,at.y-1.01),vec2f(1.19,.019),wallPx);
     }
   }
   // The desk surface and front rail are perpendicular. Equipment sits a
   // little behind the rail, at its own depth, so it clears the window sill.
   let row:f32=1.01+decor*.78;
   if(z>row&&style!=25&&style!=2&&style!=71){
     let spacing:f32=1.31+.53*fabric;
     let point:vec2f=vec2f(horizontal,origin.y)+ray*row;
     let fw:vec2f=px*(1.+row/eyeDepth);
     let front:f32=(fract((point.x+fabric)/spacing+.5)-.5)*spacing;
     let desk:f32=paneBox(vec2f(front,point.y-.742),vec2f(.47*spacing,.022),fw);
     let modesty:f32=paneBox(vec2f(front,point.y-.619),vec2f(.421*spacing,.114),fw);
     let legs:f32=paneBox(vec2f(abs(front)-.424*spacing,point.y-.374),vec2f(.022,.363),fw);
     let wood:vec3f=bounce*vec3f(.329,.242,.152);
     if(ray.y< -.006){
       let tableZ:f32=(origin.y-.764)/slope.y;
       let x:f32=(fract((horizontal+tableZ*ray.x+fabric)/spacing+.5)-.5)*spacing;
       let projected:vec2f=vec2f(fw.x+slope.x*fw.y/slope.y,fw.y/slope.y);
       let plane:f32=paneBox(vec2f(x,tableZ-row-.339),vec2f(.47*spacing,.339),projected);
       inside=mix(inside,wood*(1.13+.38*abs(x)),plane);
     }
     inside=mix(inside,wood*(.42+.21*front),modesty);
     inside=mix(inside,bounce*.072,legs);
     inside=mix(inside,wood,desk);
     let obj:vec2f=point+ray*.313;
     let bay:f32=(obj.x+fabric)/spacing+.5;
     let prop:f32=hash2(id+vec2f(floor(bay),.142));
     let x:f32=(fract(bay)-.5)*spacing+.133*(prop-.5);
     let chairQ:vec2f=abs(vec2f(x-.304,obj.y-.908))-vec2f(.128,.099);
     let chair:f32=paneStep(.058-length(max(vec2f(0.),chairQ)),fw.x+fw.y)*step(.26,prop);
     let post:f32=paneBox(vec2f(x-.304,obj.y-.728),vec2f(.021,.113),fw);
     inside=mix(inside,bounce*(.054+.211*decor*prop),max(chair,post*step(.26,prop)));
     if(prop<.64){
       let stand:f32=paneBox(vec2f(x+.191,obj.y-.843),vec2f(.034,.079),fw);
       let tv:vec2f=vec2f(x+.191,obj.y-1.061);
       let bezel:f32=paneBox(tv,vec2f(.249,.155),fw);
       let screen:f32=paneBox(tv,vec2f(.233,.136),fw);
       let glow:vec3f=mix(bounce*.103,vec3f(.107,.174,.261),step(.517,prop)*min(1.,lamp.g*3.));
       inside=mix(inside,bounce*.036,max(stand,bezel));
       inside=mix(inside,glow*(.76+.51*tv.y),screen);
     }else{
       let fileX:f32=floor((x+.334)/.073);
       let top:f32=.288+.081*hash2(id+fileX);
       let folder:f32=paneBox(vec2f(x+.172,obj.y-.764-top*.5),vec2f(.158,top*.5),fw);
       let spine:f32=slats((x+.334)/.073,.062,fw.x/.073);
       let label:f32=coverage(abs(obj.y-.936),.028,fw.y);
       inside=mix(inside,bounce*(.133+.514*label-.072*spine),folder);
     }
   }
   room=mix(room,inside,fineRoom);
 }
 // Pleated fabric hangs just behind the glass. Shade folds and cords in
 // metric space and fade narrow details to their mean before Nyquist.
 if(extent.y<1.92&&(style==12||style==21||style==17||style==71||style==72)){
   let cloth:vec2f=q+ray*.167;
   let f:vec2f=px*(1.+.167/eyeDepth);
   let fold:f32=1.-smoothstep(.022,.079,f.x);
   let ripple:f32=sin(cloth.x*10.6+cloth.y*.47+decor*7.);
   let phase:f32=cloth.x*(37.+6.*decor)+.74*ripple+.18*cloth.y;
   let pleats:f32=.78+fold*(.22*cos(phase)+.104*sin(phase*2.))+.081*ripple;
   let linen:vec3f=mix(vec3f(.568,.716,.787),vec3f(.963,.842,.68),decor);
   let spread:f32=select(.031+.878*fabric,.975,style==71);
   let seam:f32=abs(cloth.x+.192*extent.x*(decor-.5)+.026*ripple)-extent.x*(1.-spread);
   let drape:f32=paneStep(seam,f.x);
   let hem:f32=coverage(abs(seam-.018),.012,f.x);
   let gauze:vec3f=linen*(day*.323+lamp*.468)*pleats*(1.-.39*hem)*(.88+.12*cloth.y/extent.y);
   room=mix(room,gauze,.938*drape);
   if(style==72||fabric<.35){
     let bottom:f32=extent.y*(1.-1.87*decor);
     let slat:f32=slats((cloth.y-bottom)/.056,.121,f.y/.056);
     let cord:f32=coverage(abs(abs(cloth.x)-extent.x*.691),.003,f.x);
     let endRail:f32=coverage(abs(cloth.y-bottom),.013,f.y);
     let blind:vec3f=(day*.248+lamp*.669)*(.89-.342*slat-.42*cord);
     room=mix(room,blind,.716*paneStep(cloth.y-bottom,f.y));
     room*=1.-endRail*.56;
   }
 }
 return room;
}
// View the inner seal through the outer opening. Modelled panes already
// have separate mullions. Only solid city blocks need virtual crossbars.
fn windowUnit(q:vec2f,extent:vec2f,ray:vec2f,px:vec2f,eyeDepth:f32,along:f32,id:vec2f,
              day:vec3f,lamp:vec3f,mirror:vec3f,style:i32)->vec3f{
 let city:bool=style==17;
 let inset:f32=select(.032,.171,city);
 let lip:f32=select(.016,.062,city);
 let inner:vec2f=q+ray*inset;
 let fp:vec2f=px*(1.+inset/eyeDepth);
 let metal:vec3f=vec3f(.416,.439,.452)*day+lamp*.079;
 let bevel:f32=paneBox(q,extent-.006,px)-paneBox(q,extent-.013,px);
 let edge:f32=paneBox(q,extent-lip,px);
 let reveal:f32=paneBox(inner,extent-lip,fp);
 let pane:f32=paneBox(inner,extent-(lip+.014),fp);
 let seal:f32=max(0.,reveal-pane);
 let depth:f32=min(extent.x-abs(inner.x),extent.y-abs(inner.y));
 let underside:f32=smoothstep(-.16,.19,inner.y);
 let surround:vec3f=metal*(.734+.49*bevel);
 var finish:vec3f=mix(surround,metal*(.574-.347*underside),edge);
 finish*=1.-.81*seal;
 if(pane>0.){
   var room:vec3f=windowRoom(inner,extent,ray,fp,eyeDepth+inset,along+ray.x*inset,id,day,lamp,style);
   let shadow:f32=smoothstep(lip,lip+.178,depth);
   room=room*(.56+.44*shadow)+mirror;
   if(city){
     let transom:f32=inner.y-.437*extent.y;
     let upright:f32=select(abs(inner.x),abs(abs(inner.x)-extent.x*.328),extent.x>1.07);
     let sash:f32=max(coverage(upright,.027,fp.x),coverage(abs(transom),.025,fp.y));
     let gasket:f32=max(coverage(upright,.041,fp.x),coverage(abs(transom),.037,fp.y));
     room=room*(1.-gasket)+sash*metal*.894;
   }
   finish=mix(finish,room,edge*pane);
 }
 return finish;
}
fn roomLamp(id:vec2f,level:f32)->vec3f{
 let power:f32=hash2(id+vec2f(.73,6.14));
 let warmth:f32=hash2(id+vec2f(1.67,31.27));
 return level*(.41+.53*power)*mix(vec3f(1.,.609,.312),vec3f(.693,.884,1.),smoothstep(.21,.86,warmth));
}
// Use the actual UV island of each glass face. The fixed centre keeps the
// room's lighting and fabric consistent across the two triangles.
fn windowGlass(world:vec3f,normal:vec3f,view:vec3f,uv:vec2f,size:vec2f,px:vec2f,dist:f32,
               style:i32,tint:vec3f,day:vec3f,reflection:vec3f,dusk:f32)->vec3f{
 let tangent:vec3f=vec3f(normal.z,0.,-normal.x);
 let cosine:f32=clamp(abs(dot(normal,view)),.087,1.);
 let eyeDepth:f32=max(.25,dist*cosine);
 let slope:vec2f= -vec2f(dot(tangent,view),view.y)/cosine;
 let facing:f32=select(world.z,world.x,abs(normal.x)>abs(normal.z));
 let along:f32=dot(world,tangent);
 let q:vec2f=(uv-.5)*size;
 let center:vec2f=vec2f(along,world.y)-q;
 let roomId:vec2f=floor(center/vec2f(3.934,3.32)+vec2f(.396,.57))+vec2f(2.14,3.76)*floor(facing*.41);
 let smoothGlass:bool=style==2||style==15||style==25||style==32||style==51;
 let transparent:bool=style==12||style==21||style==71||style==72;
 let fresnel:f32=pow(1.-cosine,3.);
 let angle:f32=select(.189,.292,smoothGlass)+.531*fresnel;
 let curtainWall=world.x< -67.&&world.x> -209.&&world.z<54.&&world.z> -185.;
 let tintMirror=select(vec3f(.683,.852,.974),vec3f(.554,.658,.672),curtainWall);
 let mirror:vec3f=reflection*tintMirror*angle*(.872+.207*hash2(roomId));
 let glass:vec3f=pow(max(tint,vec3f(.01)),vec3f(2.2));
 var col:vec3f=mirror+glass*day*.502;
 if(abs(normal.y)<.26&&size.x>.249&&size.y>.61&&size.y<7.25&&
      (transparent||style==25||style==2)){
   var occupancy:f32=0.;
   if(style==21||style==25){occupancy=1.;}
   if(style==12||style==71||style==72){
     occupancy=select(.015,.86,tint.r>.327);
     occupancy=max(occupancy,smoothstep(.911,.98,hash2(roomId)));
   }
   let dim:f32=select(.0,.08,style==21);
   let signal=world.x< -165.19&&world.x> -167.72&&world.z> -184.&&world.z< -107.;
   if(signal&&style==12&&tint.r<.326){occupancy=.006;}
   let power=max(dusk,dim)*occupancy*(1.-.741*fresnel);
   let labLamp=vec3f(.724,.986,.948)*select(.539,1.3,world.y<4.8)*power;
   let lamp:vec3f=select(roomLamp(roomId,power),labLamp,signal);
   let sky:vec3f=day*(.716+1.17*tint);
   col=windowUnit(q,.5*size,slope,px,eyeDepth,along,roomId,sky,lamp,mirror,style);
   if(curtainWall&&dusk<.1){
    let neutral=dot(col,vec3f(.23,.682,.088));
    col=mix(col,vec3f(neutral),.37);
   }
 }else if(style==21){
   col+=vec3f(.439,.581,.628)*dusk;
 }
 if(style==15){col*=.55;}
 if(style==51){col+=vec3f(.091,.133,.145)*day;}
 return col;
}
// Interpolate visibility, never packed RG depths. A bilinear point and a
// bilinear 3x3 box share a fixed 4x4 footprint. As the footprint advances
// one texel the outgoing and incoming rows/columns both have zero weight.
fn filterSun(tc:vec2f,z:f32,mapTex:texture_2d<f32>,texelsPerMeter:f32,s:sampler)->f32{
 let size=vec2f(textureDimensions(mapTex));
 let xy=tc*size-.5;
 let base=floor(xy);
 let f=fract(xy);
 let wx=vec4f(1.-f.x,1.,1.,f.x)/3.;
 let wy=vec4f(1.-f.y,1.,1.,f.y)/3.;
 // Centre each gather between four texels. WGSL returns the upper row in
 // wz and the lower row in xy, with increasing texture coordinates.
 let t0=base/size;
 let t1=(base+vec2f(2.))/size;
 let tl=textureGather(0,mapTex,s,t0);
 let tr=textureGather(0,mapTex,s,vec2f(t1.x,t0.y));
 let bl=textureGather(0,mapTex,s,vec2f(t0.x,t1.y));
 let br=textureGather(0,mapTex,s,t1);
 // G can only add [0,1/255] to R. Skip it when the entire footprint
 // already lies beyond the comparison ramp, with a millimetre of margin.
 if(all(min(min(tl,tr),min(bl,br))>vec4f(z+.020/2400.))){return 1.;}
 if(all(max(max(tl,tr),max(bl,br))<vec4f(z-.037/2400.-1./255.))){return 0.;}
 let ul=tl+textureGather(1,mapTex,s,t0)/255.;
 let ur=tr+textureGather(1,mapTex,s,vec2f(t1.x,t0.y))/255.;
 let ll=bl+textureGather(1,mapTex,s,vec2f(t0.x,t1.y))/255.;
 let lr=br+textureGather(1,mapTex,s,t1)/255.;
 let a=sunRow(vec4f(ul.wz,ur.wz),z,wx,f.x);
 let b=sunRow(vec4f(ul.xy,ur.xy),z,wx,f.x);
 let c=sunRow(vec4f(ll.wz,lr.wz),z,wx,f.x);
 let d=sunRow(vec4f(ll.xy,lr.xy),z,wx,f.x);
 let contact=mix(b.x,c.x,f.y);
 let soft=dot(wy,vec4f(a.y,b.y,c.y,d.y));
 // Estimate blocker distance in metres from those same samples. The
 // coverage floor keeps the last sliver of a leaf from widening the kernel.
 let gap=dot(wy,vec4f(a.z,b.z,c.z,d.z))/max(1.-soft,1./9.);
 let weight=clamp(.24+gap*.00755*texelsPerMeter,.24,1.);
 return mix(contact,soft,weight);
}

fn sunRow(depth:vec4f,z:f32,w:vec4f,f:f32)->vec3f{
 let separation=(depth-z)*2400.;
 let light=smoothstep(vec4f(-.036),vec4f(.019),separation);
 let gap=clamp(-separation,vec4f(0.),vec4f(34.));
 return vec3f(mix(light.y,light.z,f),dot(w,light),dot(w,gap));
}
fn cineShadow(p:vec3f,n:vec3f,sun:vec3f,a:texture_2d<f32>,b:texture_2d<f32>,vp:mat4x4f,vw:mat4x4f,s:sampler)->f32{
 let slope=1.-max(.0,dot(n,sun));
 let pa=p+n*(.024+.061*slope);
 let uv=(vp*vec4f(pa,1.)).xy*vec2f(.5,-.5)+.5;
 let fade=smoothstep(.425,.493,max(abs(uv.x-.5),abs(uv.y-.5)));
 var nearVal=1.;var farVal=1.;
 if(fade<1.){nearVal=filterSun(uv,.5-(dot(pa,sun)+.036+.026*slope)/2400.,a,f32(textureDimensions(a).x)*2./194.,s);}
 if(fade>.0){
  let pb=p+n*(.11+.28*slope);
  let uvb=(vw*vec4f(pb,1.)).xy*vec2f(.5,-.5)+.5;
  if(all(uvb>vec2f(.001))&&all(uvb<vec2f(.999))){
   let scale=f32(textureDimensions(b).x)*length(vec3f(vw[0].x,vw[1].x,vw[2].x));
   farVal=filterSun(uvb,.5-(dot(pb,sun)+.136)/2400.,b,scale,s);
  }
 }
 return mix(nearVal,farVal,fade);
}

// Integrate the continuous footprint of a leaf over the sun map. A rotating
// binary PCF pattern is unstable for gaps narrower than a shadow texel.
fn leafShadow(p:vec3f,n:vec3f,sun:vec3f,a:texture_2d<f32>,vp:mat4x4f,radius:i32)->f32{
 let pa=p+n*.040;
 let uv=(vp*vec4f(pa,1.)).xy*vec2f(.5,-.5)+.5;
 let xy=uv*vec2f(textureDimensions(a))-.5;
 let first=vec2i(floor(xy))-vec2i(radius-1);
 let z=.5-(dot(pa,sun)+.065)/2400.;
 let r=f32(radius);
 var light=0.;
 for(var j=0;j<2*radius;j++){
   for(var i=0;i<2*radius;i++){
     let pos=first+vec2i(i,j);
     let w=vec2f(r)-abs(vec2f(pos)-xy);
     let raw=textureLoad(a,pos,0).rg;
     light+=w.x*w.y*smoothstep(-.000048,.000048,raw.r+raw.g/255.-z);
   }
 }
 return light/(r*r*r*r);
}
