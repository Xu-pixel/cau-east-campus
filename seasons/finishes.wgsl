// The colour channel carries diffuse luminance, GB a pair of slopes, A the
// measured roughness. All four channels are linear data. Gradients in metres
// are computed in radiance() before any fragment-dependent branch.
let towerBrick=k==101;
let fired=k==6||k==89||towerBrick;
let polish=k==93||k==97||k==44;
let coated=k==69||k==70||k==82||k==88||k==91;
let hardware=k==3||k==10||k==18||k==33||k==40||k==79||k==94||k==96||k==98||
             (k>=47&&k<=58&&!glazing&&k!=55&&k!=56);
let synthetic=k==27||k==28||k==29||(k>=59&&k<=62);
let mineral=walk||cement||polish||coated||k==0||k==17||fired;
let scanWeight=1.-smoothstep(.047,.39,footprint);
let rimST=max(vec2f(0.),min(st,1.-st)*sizeST);
let sep=min(rimST.x,rimST.y);
let faceToAxes=mat2x2f(dU/max(.0001,length(dU)),dV/max(.0001,length(dV)));
let facePixel=max(vec2f(.0002),(abs(su)+abs(sv))*sizeST);
if(k==74&&m!=2.&&footprint<.035){
 // Corten screen. Use the existing engraved strokes as a shallow height
 // field, sampling the same atlas cell and mip as the lettering. A dark
 // stroke is recessed, leaving a narrow sunlit rim on the opposite wall.
 let cell=vec2f(.25,.125);
 let tc=(vec2f(1.004)+.992*vec2f(st.x,1.-st.y))*cell;
 let gu=clamp(su*vec2f(1.,-1.),vec2f(-.15),vec2f(.15))*cell;
 let gv=clamp(sv*vec2f(1.,-1.),vec2f(-.15),vec2f(.15))*cell;
 let margin=clamp(.0034/max(sizeST,vec2f(.01)),vec2f(.00087),vec2f(.0037))*cell;
 let u=vec2f(margin.x,0.);let v=vec2f(0.,-margin.y);
 let left=textureSampleGrad(markings,linearS,tc-u,gu,gv).r;
 let right=textureSampleGrad(markings,linearS,tc+u,gu,gv).r;
 let bottom=textureSampleGrad(markings,linearS,tc-v,gu,gv).r;
 let upper=textureSampleGrad(markings,linearS,tc+v,gu,gv).r;
 let resolved=1.-smoothstep(.006,.035,footprint);
 let roll=faceToAxes*vec2f(left-right,bottom-upper)*resolved;
 let cut=clamp(1.4*length(roll),0.,1.);
 relief+=roll*1.38;
 rough=.792-.241*cut;
 gloss=.037+.06*cut;
 albedo*=1.+.173*cut;
}
// Tatami layers 0/1/2/5 use surveyed pigment and four AO channels in 8.
// Bricks use the matching sRGB + AO layers 9/10, including the mortar.
// Choose a single continuous projection for each elevation. Running the
// old procedural joints here would draw two overlapping coursing grids.
let hasTatami=textureNumLayers(materials)==11u;
let wall=k==6||k==31||k==42||(!top&&k==1&&!cladding);
if(hasTatami&&(street||wall)&&m!=2.&&scanWeight>.001){
 let campusRed=k==6&&p.x> -173.&&p.x< -122.&&p.z> -180.&&p.z< -95.;
 let coat=k==31||k==42;
 let layer=select(select(select(1,2,coat),0,street),select(7,6,campusRed),k==6);
 let period=select(select(select(1.23,1.,coat),4.04,street),select(1.4,1.95,campusRed),k==6);
 let metric=vec2f(select(1.,1./max(.707,max(dir.z,dir.x)),!top&&dir.y<.025),1.)/period;
 let tile=axes*metric;
 let sx=dx*metric;let sy=dy*metric;
 var scan=textureSampleGrad(materials,linearS,tile,layer,sx,sy);
 var cavity=1.;
 if(k==6){
  let rgba=textureSampleGrad(materials,linearS,tile,layer+3,sx,sy);
  let pigment=pow(max(rgba.rgb,vec3f(.01)),vec3f(2.2));
  albedo=mix(albedo,pigment,scanWeight*select(.57,.84,campusRed));
  cavity=rgba.a;
 }else{
  var mean=select(select(.587,.442,coat),.419,street);
  let occ=textureSampleGrad(materials,linearS,tile,8,sx,sy);
  cavity=select(select(occ.g,occ.b,coat),occ.r,street);
  if(street){
   // Weathered patches, with a different period from the aggregate.
   let worn=smoothstep(.469,.663,.69*t0.r+.31*t1.r);
   if(worn>.005){
    let alternate=axes/3.+vec2f(.389,.151);
    scan=mix(scan,textureSampleGrad(materials,linearS,alternate,5,dx/3.,dy/3.),worn);
    cavity=mix(cavity,textureSampleGrad(materials,linearS,alternate,8,dx/3.,dy/3.).a,worn);
    mean=mix(mean,.335,worn);
   }
  }
  albedo*=clamp(1.+(scan.r-mean)*select(1.41,2.13,street)*scanWeight,.46,1.63);
 }
 let detail=scanWeight*select(.86,.68,coat);
 materialAO=mix(1.,cavity,detail);
 relief+=(scan.gb*2.-1.)*detail;
 rough=mix(rough,clamp(scan.a,.26,.96),detail);
}else if((mineral||street||hardware||synthetic)&&m!=2.&&scanWeight>.001){
 let renderCoat=k==31||k==42||k==17;
 let ceramic=k==69;
 let split=k==70;
 let granite=k==82||k==88||k==91;
 let polishedSlab=k==97||k==93;
 let sheeting=hardware&&k>=47&&k<=58;
 let coursed=(walk&&k!=26)||k==1||k==44;
 let platform=k==0&&top&&all(abs(tint.rgb*255.-vec3f(136.,143.,151.))<vec3f(.55));
 let layer=select(select(1,2,renderCoat),0,street);
 let pitch=select(select(1.71,3.54,renderCoat),4.04,street);
 let scale=1./select(select(pitch,1.127,granite||ceramic||fired),.814,hardware||synthetic);
 // An oblique face has fewer projected metres along its sloping direction.
 // Undo the foreshortening for the scan and its derivatives together. Keep
 // the continuous world projection on curved shafts and across terrain cuts.
 let oblique=!top&&dir.y<.025&&sizeST.x>.224&&!hardware;
 let stretchX=select(1.,1./max(.707,max(dir.z,dir.x)),oblique);
 let metric=vec2f(stretchX,1.);
 var siteUV=axes*metric;
 if(walk){siteUV+=paverOffset;}
 let sx=dx*metric;
 let sy=dy*metric;
 // A second projection, rotated and offset. Rotate its decoded slope back
 // into the first basis before applying the same weight as the pigment.
 let turn=mat2x2f(vec2f(.8,-.6),vec2f(.6,.8));
 let a=textureSampleGrad(materials,linearS,siteUV*scale,layer,sx*scale,sy*scale);
 let tilt=scale*1.199;
 let b=textureSampleGrad(materials,linearS,(turn*siteUV)*tilt+vec2f(.389,.151),layer,(turn*sx)*tilt,(turn*sy)*tilt);
 let w=smoothstep(.36,.648,.69*t0.r+.31*t1.r);
 let raw=mix(a,b,w);
 let middle=select(vec2f(.5),vec2f(.541,.455),renderCoat&&!hasTatami);
 let slopes=mix(a.gb-middle,transpose(turn)*(b.gb-middle),w)*metric;
 let stain=raw.r-select(select(select(.711,.511,renderCoat),.515,street),select(.587,.442,renderCoat),hasTatami);
 let grain=raw.a-select(select(select(.844,.796,renderCoat),.929,street),.804,hasTatami);
 let detail=scanWeight*select(.98,.56,polish||hardware);
 if(split&&sizeST.x<.67&&sizeST.y<.25){
  // The footing is made from individual split-face blocks. Its older
  // continuous atlas has painted joints at a different spacing, which
  // would cut extra courses through the middle of these small meshes.
  let blockTone=pow(tint.rgb,vec3f(2.2))*1.55*(.99+.17*(t1.r-.5)+.12*(fine.r-.5));
  albedo=mix(albedo,blockTone,scanWeight);
 }
 // S is the signed distance from the joint centre, positive on the
 // right or upper unit. Integrate a finite slot, not a line or a normal
 // map repeated across it. Dimensions below are in metres.
 let limeBed=k==6&&p.x> -173.&&p.x< -122.&&p.z< -95.&&p.z> -180.;
 let precast=k==31&&!top&&p.y>.4&&sizeST.y>.89;
 if(fired||ceramic||coursed||platform||polishedSlab||sheeting||precast){
  var unit=vec2f(1.135,.72);
  var at=axes;
  var pixel=texWidth;
  var gap=vec2f(.0028);
  var lip=vec2f(.0039);
  var depth=.0046;
  var basis=mat2x2f(vec2f(1.,0.),vec2f(0.,1.));
  if(fired){
   unit=vec2f(.245,.065);
   at=siteUV+.0021*(raw.gb-.5)+.0013*(fine.gb-.5);
   pixel=texWidth*metric;
   gap=vec2f(select(.00255,.0038,limeBed)+.0037*max(0.,.66-raw.r)+.0006*(t1.g-.5));
   depth=select(.0038,.0051,limeBed);
   lip=vec2f(.0024+.0013*max(0.,.71-raw.r));
   if(towerBrick){
    // Whole bricks per course on the tapered 1952 water tower. Project
    // gradients onto the tangent, so the angular seam has no wider mip.
    let radial=p.xz-vec2f(-109.,270.);
    let tangent=normalize(vec2f(-radial.y,radial.x));
    let row=floor(p.y/.074);
    let courseRadius=select(4.1-.076*row*.074,3.48,p.y>19.6);
    let count=round(6.2831853*courseRadius/.252);
    unit=vec2f(.252,.074);
    at=vec2f((atan2(radial.y,radial.x)/6.2831853+.5)*count*unit.x,p.y)+.0019*(fine.gb-.5);
    pixel.x=max(.0002,abs(dot(worldDx.xz,tangent))+abs(dot(worldDy.xz,tangent)));
    gap=vec2f(.0048)+.0017*(raw.r-.5);
    depth=.0061;
   }
  }else if(ceramic){
   // Align with the 106 mm module and existing glaze under the windows.
   unit=vec2f(.106);at+=.5*unit;
   gap=vec2f(.00186);depth=.00215;lip=vec2f(.00173);
  }else if(cladding){
   unit=max(sizeST,vec2f(.001));at=st*unit;pixel=facePixel;
   basis=faceToAxes;gap=vec2f(.007,select(.008,.026,zone==68&&st.y<.5));
   lip=vec2f(.0031);depth=.012;
  }else if(walk){
   unit=paverSize;
   lip=vec2f(.0045+.0018*max(0.,.711-raw.r));depth=.0057;
  }else if(polishedSlab){
   unit=vec2f(.935,.638);gap=vec2f(.003);lip=vec2f(.0021);depth=.00265;
  }else if(platform){
   // The metal dividers are real meshes. Round the adjacent stone at
   // the same pitch as the fourteen rows in the 5.307 m station apron.
   unit=vec2f(1.,5.307/14.);at=vec2f(.5,axes.y-238.88246);
   gap=vec2f(.0035);lip=vec2f(.0047);depth=.0044;
  }else if(sheeting){
   unit=vec2f(1.,select(.226,.115,k==48));
   at=vec2f(.5,select(axes.y,p.x,top));
   if(top){basis=mat2x2f(vec2f(0.,1.),vec2f(1.,0.));pixel=texWidth.yx;}
   gap=vec2f(.0094);lip=vec2f(.0042);depth=.0069;
  }else if(precast){
   unit=vec2f(1.,.9045);at=vec2f(.5,axes.y-.23);
   gap=vec2f(.0017);lip=vec2f(.0023);depth=.0027;
  }
  let phase=at/unit;
  let bond=select(phase+vec2f(select(0.,fract(floor(phase.y)*.5),fired),0.),paverPhase,walk);
  let signedD=(fract(bond+.5)-.5)*unit;
  let unitID=floor(bond);
  let unitTone=hash2(unitID)-.5;
  let resolve=1.-smoothstep(.24*unit,.91*unit,pixel);
  let visibility=select(min(resolve.x,resolve.y),resolve.y,sheeting||precast||platform);
  // Project the viewing ray to the foot of the joint. Its overlap with
  // the open mouth gives the visible recessed bed. Intersect that with
  // the aperture projected from the sun for the tiny cast shadow.
  let axisNormal=select(select(ng.xy,ng.zy,dir.x>dir.z),ng.xz,top);
  let viewPlane=select(select(view.xy,view.zy,dir.x>dir.z),view.xz,top);
  let sunPlane=select(select(sun.xy,sun.zy,dir.x>dir.z),sun.xz,top);
  let facing=dot(view,ng);
  let lighting=dot(sun,ng);
  let retreat=transpose(basis)*(viewPlane-axisNormal*facing)*(depth/max(.123,facing));
  let shadow=retreat-transpose(basis)*(sunPlane-axisNormal*lighting)*(depth/max(.108,lighting));
  let lo=signedD-.5*pixel;
  let hi=signedD+.5*pixel;
  let left=max(lo,-gap);
  let right=min(hi,gap);
  let opening=max(vec2f(0.),(right-left)/pixel);
  let lower=max(left,retreat-gap);
  let upper=min(right,retreat+gap);
  let bed=max(vec2f(0.),(upper-lower)/pixel);
  let sunlit=max(vec2f(0.),(min(upper,shadow+gap)-max(lower,shadow-gap))/pixel);
  let cheeks=max(vec2f(0.),opening-bed);
  let shade=max(vec2f(0.),bed-sunlit)*smoothstep(.014,.29,lighting)*smoothstep(.0,.19,sun.y);
  // Integrate opposite bevels separately. Their normals cancel when
  // the whole joint lands in one pixel, even at grazing incidence.
  let before=max(vec2f(0.),min(hi,-gap)-max(lo,-gap-lip))/pixel;
  let after=max(vec2f(0.),min(hi,gap+lip)-max(lo,gap))/pixel;
  let shoulder=before+after;
  let radius=select(select(.724,.91,walk||sheeting),.513,ceramic||polishedSlab);
  let lipNormal=radius*(before-after);
  let sideNormal=sign(retreat)*cheeks*select(.623,.78,cladding||sheeting);
  let weight=visibility*scanWeight;
  let line=1.-(1.-opening.x)*(1.-opening.y);
  let sides=max(cheeks.x,cheeks.y);
  let shadowed=max(shade.x,shade.y);
  let bevel=max(shoulder.x,shoulder.y);
  if(fired){
   var faceColor=albedo*vec3f(1.014,.937,.899)*(1.+weight*.329*unitTone+.184*(t0.g-.5));
   if(towerBrick){
    let fire=hash2(unitID+vec2f(17.,37.));
    let colour=mix(vec3f(.42,.44,.61),vec3f(1.27,1.46,1.48),smoothstep(.04,.89,fire));
    faceColor*=mix(vec3f(.91,.97,1.09),colour,weight);
    faceColor+=vec3f(.008,.012,.014)*(.65+t1.r);
   }
   let lime=select(vec3f(.415,.37,.313),vec3f(.569,.508,.456),limeBed)*(.95+.15*t1.r);
   let mortar=mix(select(.082,.114,limeBed),line,visibility);
   albedo=mix(faceColor,lime,select(.72,.86,limeBed)*max(.0,mortar-.57*sides*visibility));
   rough=.719+.129*line*weight;
  }else if(ceramic){
   let variation=(hash2(unitID+vec2f(7.2,11.))-.5);
   albedo*=1.+weight*(.15*unitTone+.065*variation);
   albedo=mix(albedo,vec3f(.239,.208,.189),.61*weight*line);
   relief+=vec2f(variation,unitTone)*.048*weight;
   rough=.426+.117*unitTone*weight+.331*weight*line;
   gloss=.058-.036*line*weight;
  }else if(coursed&&!cladding){
   // Replace the base shader's symmetric broad slope. Keep its filtered
   // pigment and the previously sampled micro-normal.
   let soft=vec2f(coverage(signedD.x,.0056,pixel.x),coverage(signedD.y,.0056,pixel.y));
   relief+=sign(signedD)*soft*.17*(1.-smoothstep(unit.y*.24,unit.y*.96,footprint));
  }else if(platform){
   albedo*=1.+.091*unitTone*visibility;
  }
  let cavity=select(select(.23,.467,platform||ceramic||precast),.174,coursed||sheeting);
  albedo*=1.-weight*min(.726,line*cavity+.134*bevel+.161*sides+.227*shadowed);
  relief+=basis*(lipNormal+sideNormal)*weight;
  rough=mix(rough,.836,weight*line*.46);
  gloss*=1.-.47*line*weight;
 }
 let strength=select(select(1.35,.81,renderCoat),1.84,street);
 let pigment=select(strength,select(.35,.68,synthetic),hardware||synthetic);
 albedo*=clamp(1.+stain*pigment*detail,.484,1.66);
 // Decode slopes from packed [0,1] normal channels. Preserve the smaller
 // slope range of glazed ceramic, brushed metal, and polished stone.
 let tooth=select(select(.576,.724,street||walk||fired||granite),.978,split);
 let gain=select(select(tooth,.29,ceramic||polish||synthetic||k==17),.174,hardware);
 let decoded=2.*slopes;
 let nz=sqrt(max(.39,1.-dot(decoded,decoded)));
 relief+=decoded*(gain*detail/nz);
 rough=clamp(rough+grain*detail*select(.872,.362,renderCoat)-.23*stain*detail,.141,.961);
 if(hardware){
  // Long brushed striations run across the rolling direction of each sheet.
  let vertical=sizeST.y>2.5*sizeST.x&&!top;
  let stretch=select(vec2f(.309,5.181),vec2f(5.181,.309),vertical);
  let draw=textureSampleGrad(materials,linearS,axes*stretch,1,dx*stretch,dy*stretch);
  let satin=draw.r-select(.708,.587,hasTatami);
  albedo*=1.+.286*satin*detail;
  rough=clamp(rough+.217*satin*detail,.131,.83);
  relief+=select(vec2f(0.,draw.b-.5),vec2f(draw.g-.5,0.),vertical)*.174*detail;
 }
 // Real block ends and extrusion corners use the local face boundary.
 // Avoid inventing seams along the triangulation of the ground or at
 // the meridians on round shafts. Broad stone noses have a larger roll
 // than extruded aluminium frames and sharp rolled sheet edges.
 let trim=hardware&&k!=98&&k!=94;
 let stoneEdge=split||granite||polishedSlab||(!top&&!cladding&&k==1);
 if((trim||stoneEdge)&&abs(dot(faceToAxes[0],faceToAxes[1]))<.041){
  let radius=select(select(.0041,.0067,split||granite),select(.00165,.0028,sheeting),trim);
  let width=min(vec2f(radius),sizeST*.157);
  let ends=1.-smoothstep(vec2f(0.),vec2f(.052),facePixel);
  let sides=clamp((width+.5*facePixel-rimST)/facePixel,vec2f(0.),vec2f(1.));
  let arc=clamp(sides,vec2f(0.),width/facePixel)*ends;
  let rectangular=select(1.,0.,sizeST.x<.127&&sizeST.y>.51&&(granite||k==10||k==96));
  let roll=arc*vec2f(rectangular,1.);
  let weight=max(roll.x,roll.y)*scanWeight;
  relief+=faceToAxes*(sign(st-.5)*roll)*.793*scanWeight;
  albedo*=1.+select(.087,.172,trim)*weight;
  rough=max(.147,rough-select(.065,.117,trim)*weight);
  gloss+=select(.027,.074,trim)*weight;
  if(k==88&&!top){
   // The tread overhang shades the upper lip of each recessed riser.
   let recess=1.-smoothstep(.001,.028+facePixel.y,(1.-st.y)*sizeST.y);
   albedo*=1.-.312*recess*scanWeight;
  }
 }
 if(k==97||k==93){
  let bands=dot(axes,vec2f(2.107,3.351))+t0.b*2.51+t1.g*1.61+.441*stain;
  let veins=pow(1.-abs(sin(bands)),5.)*detail;
  albedo*=1.-.174*veins;
  rough=clamp(rough+.069*veins,.175,.493);
 }
}
