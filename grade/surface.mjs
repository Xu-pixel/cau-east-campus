export {barkTexture} from './plantTextures.mjs';

// The layers in this array have isolated mip chains. Each field is seamless and
// deterministic, with no images or network requests needed at run time.
export function surfacePixels(){
  const w=512, N=w*w, data=new Uint8Array(N*4*2), field=new Float32Array(N);
  let seed=0x711ca;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const index=(x,y)=>(x&511)+((y&511)<<9);
  const byte=x=>Math.min(255,Math.max(0,Math.round(x)));
  const smooth=x=>x*x*(3-2*x);
  // R: the low- and middle-frequency structure of a porous surface.
  for(let f=4, gain=.58;f<=256;f*=2,gain*=.672){
    const grid=Float32Array.from({length:f*f},()=>rand()-.5);
    const t=f/w;
    for(let y=0;y<w;y++){
      const i=Math.floor(y*t), v=smooth(y*t-i),a=i*f,b=((i+1)%f)*f;
      for(let x=0;x<w;x++){
        const j=Math.floor(x*t),u=smooth(x*t-j),l=(j+1)%f;
        field[x+y*w]+=gain*((1-v)*((1-u)*grid[a+j]+u*grid[a+l])+v*((1-u)*grid[b+j]+u*grid[b+l]));
      }
    }
  }
  // G: grains and flecks of mica, with a few sparse pores.
  const wave=Float32Array.from({length:w},(_,t)=>Math.sin(t*2*Math.PI/w));
  for(let i=0;i<N;i++){
    const x=i%w,y=i>>9;
    // Subtle domain warp removes the right angles of a Cartesian noise lattice.
    const u=x+18*wave[(y+117)&511]+8*wave[(x+2*y+53)&511]+2*wave[(3*x+5*y+85)&511];
    const v=y+17*wave[(x+286)&511]+7*wave[(y-2*x+217)&511]+3*wave[(3*x+4*y+27)&511];
    const a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b;
    const value=(1-t)*((1-s)*field[index(a,b)]+s*field[index(a+1,b)])
                +t*((1-s)*field[index(a,b+1)]+s*field[index(a+1,b+1)]);
    data[4*i]=byte(127+value*255);
    data[4*i+1]=byte(126+109*(rand()+rand()-1)+(rand()<.047?-81:0));
    data[4*i+2]=byte(48+rand()*38);
  }
  // B: overlapping leaf / grit shapes with sun-facing and shaded edges.
  for(let i=0;i<23200;i++){
    const x=rand()*w,y=rand()*w,r=1.4+rand()*4.3, h=r*(.38+.41*rand());
    const a=rand()*Math.PI, c=Math.cos(a),s=Math.sin(a),l=100+rand()*86;
    for(let j=Math.floor(y-r);j<=y+r;j++) for(let q=Math.floor(x-r);q<=x+r;q++){
      const u=(c*(q-x)+s*(j-y))/r,v=(c*(j-y)-s*(q-x))/h;
      if(u*u+v*v<=1)data[index(q,j)*4+2]=byte(l+55*v-20*u*u+14*rand());
    }
  }
  // A: roads develop wandering hairline cracks and forks at different scales.
  function crack(x,y,a,length,size,forks){
    const initial=a;
    for(let i=0;i<length;i++){
      const v=(rand()-.5)*.6;
      a+=v+.085*(initial-a);
      x+=Math.cos(a+v);y+=Math.sin(a+v);
      const b= (.8+rand()*.47)*size*Math.sin(Math.PI*(.05+.93*i/length));
      for(let j=-2;j<=2;j++) for(let q=-2;q<=2;q++){
        const X=Math.round(x)+q,Y=Math.round(y)+j,k=index(X,Y)*4+3;
        data[k]=Math.max(data[k],byte(222*(b+.52-Math.hypot(x-X,y-Y))));
      }
      if(forks && rand()<.037)crack(x,y,a+(rand()<.5?1:-1)*(.4+rand()*.83),12+rand()*52,size*.6,forks-1);
    }
  }
  for(let i=0;i<9;i++)crack(w*rand(),w*rand(),rand()*6.28,55+rand()*240,.45+rand()*.77,2);
  // Varied grains of aggregate and weathered, broken edges. Kept in G so
  // that the fine detail is filtered in the same mip chain as the pores.
  for(let i=0;i<10400;i++){
    const x=w*rand(),y=w*rand(),a=rand()*Math.PI,s=Math.sin(a),c=Math.cos(a);
    const radius=.84+rand()**2*3.8,short=radius*(.3+rand()*.52);
    const v=(rand()<.62?-1:1)*(44+rand()*60);
    for(let j=Math.floor(y-radius);j<=y+radius;j++) for(let q=Math.floor(x-radius);q<=x+radius;q++){
      const t=((q-x)*c+(j-y)*s)/radius,b=((j-y)*c-(q-x)*s)/short;
      const dist=t*t+b*b;
      if(dist>1)continue;
      const k=index(q,j)*4+1;
      data[k]=byte(data[k]+v*(1-dist*.67)+24*b);
    }
  }
  // One auxiliary mineral field, packed as tone, dH/du, dH/dv and pore.
  // Primary wood and bark now have separate texture sources.
  const heights=new Float32Array(N);
  function normals(layer,gainX,gainY){
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){
      const k=4*(layer*N+x+y*w);
      data[k+1]=byte(127.5+gainX*(heights[index(x-1,y)]-heights[index(x+1,y)]));
      data[k+2]=byte(127.5+gainY*(heights[index(x,y-1)]-heights[index(x,y+1)]));
    }
  }
  // Quartz, basalt chips, shallow grit and pinholes. A flamed granite slab
  // retains a few specular mineral facets even where its binder is matte.
  for(let i=0;i<N;i++){
    const s=(rand()-.5)*56+(data[4*i+1]-124)*.34;
    data[4*(N+i)]=byte(129+s+field[i]*29);
    heights[i]=s*.49+(rand()-.5)*18;
    data[4*(N+i)+3]=byte(126+field[i]*49+.56*(data[4*i+1]-124));
  }
  for(let i=0;i<32000;i++){
    const x=rand()*w,y=rand()*w,a=rand()*6.283,c=Math.cos(a),s=Math.sin(a);
    const r=.61+rand()**3*3.03,h=r*(.38+rand()*.57),f=rand();
    const delta=f<.19?-116:f<.52?-49:32+rand()*64;
    const lift=f<.23?-53:rand()*44-11;
    const roughness=f<.23?99:rand()*104-69;
    const tip=rand()-.5;
    for(let j=Math.floor(y-r);j<=y+r;j++)for(let q=Math.floor(x-r);q<=x+r;q++){
      const u=((q-x)*c+(j-y)*s)/r,v=((j-y)*c-(q-x)*s)/h;
      const d=u*u+v*v+tip*(u*v+.4*u*u*u);
      if(d>1.14)continue;
      const k=index(q,j),jitter=rand();
      const gain=Math.min(1,(1.13-d)*2.5)*(.55+.41*jitter);
      heights[k]=heights[k]*(1-.61*gain)+(lift+u*10+v*13)*gain;
      data[4*(N+k)]=byte(data[4*(N+k)]+delta*gain+7*v);
      data[4*(N+k)+3]=byte(data[4*(N+k)+3]+roughness*gain);
    }
  }
  normals(1,1.16,1.16);
  return {data,width:w};
}

export function makeSurfaceTexture(THREE,{data,width:w}=surfacePixels()){
  const tex=new THREE.DataArrayTexture(data,w,w,2);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.anisotropy=4;
  tex.needsUpdate=true;
  return tex;
}

export const surfaceGLSL = `
uniform highp sampler2DArray uSurface,uMaterials;
uniform sampler2D uBark,uShrub;
vec4 sfField(vec2 uv){return texture(uSurface,vec3(uv,0.));}
// Dielectric GGX lobe. Approximate the angle of incidence at the half-vector
// from the three dot products already used by the main light. Bound tiny
// glints on subpixel grains so they remain stable at walking resolution.
float sfSheen(float rough,float nv,float nl,float nh){
  float a=max(.055,rough*rough),a2=a*a;
  float d=1.-nh*nh*(1.-a2);
  float fr=max(0.,1.-(nv+nl)/max(2.*nh,.02));
  float F=.038+.52*(fr*fr)*(fr*fr)*fr;
  float G=.5/max(.10,mix(2.*nl*nv,nl+nv,a));
  return min(.39,nl*F*G*.31831*a2/max(.00008,d*d));
}
float sfHash(vec2 id){
  vec3 b=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
  b+=dot(b,b.yzx+33.33);
  return fract((b.x+b.y)*b.z);
}
// Integrated coverage of a narrow joint (d measured from its centreline).
vec2 sfLine(vec2 d,vec2 fw,vec2 radius){
  vec2 a=clamp((d+radius)/fw+.5,0.,1.);
  vec2 b=clamp((d-radius)/fw+.5,0.,1.);
  return a-b;
}
void campusSurface(in vec3 p, in vec3 ng, in int k, in float mode,
                   inout vec3 albedo, inout vec3 n, inout float rough, out float wet){
  wet=0.;
  bool sfFlat=abs(ng.y)>.75;
  bool sfX=abs(ng.x)>abs(ng.z);
  vec3 sfU=(!sfFlat && sfX)?vec3(0,0,1):vec3(1,0,0);
  vec3 sfV=sfFlat?vec3(0,0,1):vec3(0,1,0);
  vec2 uv=vec2(dot(sfU,p),dot(sfV,p));
  vec2 fw=max(fwidth(uv),vec2(.0006));
  float pitch=max(fw.x,fw.y);
  bool white=mode>1.5, rain=mode>.5 && !white;
  bool slab=(k==4 || k==5 || k==23 || k==26);
  bool mosaic=(k==26 || (k==23 && sfFlat && p.y<.026 && abs(p.x-.625)<6.451 && p.z>=-9.512 && p.z<=5.972));
  if(white && !slab && k!=6)return;
  if(k>=27&&k<=29){
    // Porous EPDM and directional turf fibres. Coarse patches stay visible
    // after the grain has been filtered at a shallow camera angle.
    vec4 large=sfField(uv*.044+vec2(.21,.61));
    vec4 field=sfField(uv*.264+large.gb*.09);
    vec4 grain=sfField(mat2(1.03,.67,-.67,1.03)*uv);
    float speck=(grain.b-.5),tile=(field.g-.5);
    if(k==28){
      vec4 blade=sfField(uv*vec2(2.94,.852)+field.gg*.15);
      float ruts=1.-smoothstep(.63,1.21,abs(p.x-151.5)/5.+abs(abs(p.z-139.)-51.)/4.+tile*.54);
      float fibre=(blade.b-.5)*1.04+(grain.g-.5)*.51;
      float joins=sfLine(abs(mod(uv+vec2(2.32,.12),vec2(4.,5.275))-vec2(2.,2.6375)),fw,vec2(.018)).x;
      albedo=albedo*(1.+fibre+.25*tile+.19*(large.r-.5)-.075*joins)+ruts*vec3(.055,.019,-.003);
      rough=.776+.18*tile;
      n=normalize(ng+vec3(speck*.644,0.,fibre*.415));
      return;
    }
    float aggregate=.85*speck+.375*(grain.g-.5)+.27*tile;
    vec2 d=p.xz-vec2(151.5,139.);
    float toLine=length(vec2(d.x,max(abs(d.y)-42.2,0.)))-36.5;
    float t=toLine/1.22;
    float worn=.5+.5*cos(6.283185*(t-.45+.135*large.g));
    if(k==27){
      albedo*=.933+aggregate+.29*(large.r-.5)+.078*worn;
      albedo+=vec3(.021,.026,.014)*worn;
    }else{
      float chip=smoothstep(.63,.85,grain.b*.67+field.r*.33);
      albedo*=.946+.53*aggregate-.29*chip;
    }
    n=normalize(ng+vec3(grain.b-.5,0.,grain.g-.5)*.57);
    rough=clamp(.74+.28*speck-.15*worn,.34,.93);
    if(rain){
      float pool=smoothstep(.517,.76,.59*large.r+.31*field.r+.1*grain.g);
      rough=mix(.48+.18*speck,.105,pool);
      n=normalize(mix(n,ng,.76+.211*pool));
      wet=.247+.698*pool;albedo*=.82-.094*pool;
    }
    return;
  }
  if(k==13){
    wet=1.;rough=.054;
    vec2 ripple=vec2(sfField(uv*.972+.23).r-.5,sfField(mat2(.8,.6,-.6,.8)*uv*.191+.78).r-.5)*vec2(.043,.024);
    n=normalize(ng+sfU*ripple.x+sfV*ripple.y);return;
  }
  if(slab || k==14){
    float crevice=0.,piece=.5,rim=0.,wear=0.,dust=0.,track=0.,cracks=0.;
    mat2 rot=mat2(.8,.6,-.6,.8);
    vec4 flake=vec4(.5),medium=vec4(.5),slow=vec4(.5),grit=vec4(.5);
    float nearDetail=1.-smoothstep(.026,.115,pitch);
    bool sidewalk=k==4&&sfFlat&&p.y<.075&&(p.z< -133.||(p.z<43.&&(p.x< -58.||p.x>65.)));
    if(!white){
      // Mineral facets span .7–2.4 mm/texel, from paver to asphalt.
      // Secondary clusters cross their grain at a different scale.
      medium=sfField(rot*uv*.191+.78);
      flake=texture(uSurface,vec3(uv*(k==14?.81:sidewalk?2.71:1.394)+medium.r*vec2(.157,.08),1.));
      slow=sfField(uv*.0521+.452);
      grit=sfField(mat2(.366,-.172,.172,.366)*uv+vec2(.13,.38));
    }
    float chipNoise=smoothstep(.515,.77,.41*flake.a+.59*grit.b);
    float dirtMask=smoothstep(.441,.683,.52*medium.r+.35*grit.r+.13*flake.a);
    vec2 slope=vec2(0.);
    if(slab){
      // In the west sidewalk (095943 at 0 s), each group interlocks two
      // stacked stretchers with one soldier. Preserve large flagstones,
      // dark bands and the longitudinal orientation of the main square.
      float across=.53353;
      float anchor=-23.8;
      if(uv.y>=6.){across=.5397; anchor=uv.y<17.?-26.2:uv.y<31.?-28.3:-31.6;}
      bool rowWalk=k==5&&(uv.x< -28.8||uv.x>49.42)&&uv.y< -15.;
       vec2 dims=rowWalk?vec2(.347,.694):k==23?vec2(.455):k==5?vec2(across,1.):vec2(.948,.474);
      vec2 g=(uv-vec2(anchor,-7.78))/dims;
      if(k==4)g.x+=.5*mod(floor(g.y),2.);
      if(k==5 && p.y<.014 && p.x>=-21.68 && p.x<12.49 && p.z>=-39.6 && p.z<4.26){
        dims=vec2(.43,.86);g=(uv-vec2(.625,-7.78))/dims;
      }
      if(mosaic){
        vec2 here=uv-vec2(.625,-1.765);
        bool fringe=abs(here.y)>6.015 || abs(here.x)>4.73;
        dims=fringe?vec2(.43,.86):vec2(.215,.401);
        g=(uv-vec2(.625,-7.78))/dims;
        float h=sfHash(floor(g)+vec2(.37,.47));
        if(!white && k==23){
          if(fringe)albedo=mix(vec3(.613,.62,.597),vec3(.895,.887,.85),smoothstep(.12,.89,h));
          else albedo=mix(vec3(.79,.763,.714),vec3(.855,.83,.79),h);
        }
      }
       if(rowWalk){
         g=uv/dims;g.y+=.5*mod(floor(g.x),2.);
         if(!white){
           float zone=uv.x<0.?uv.x+36.028:uv.x-57.949;
           float rand=sfHash(floor(g));
           if(abs(zone-.42)<1.52)albedo=vec3(.417,.398,.382)*(.924+.151*rand);
           else albedo=mix(vec3(.586,.566,.535),vec3(.798,.783,.755),smoothstep(.22,.73,rand));
         }
       }
      vec2 id=floor(g),dist=(fract(g)-.5)*dims;
      if(sidewalk){
        vec2 local=uv/.108;
        float row=floor(local.y*.5);
        local.x+=abs(mod(row,4.)-2.);
        float column=floor(local.x/3.),u=local.x-column*3.;
        float v=local.y-row*2.;
        bool header=u>=2.;
        dims=header?vec2(.108,.216):vec2(.216,.108);
        dist=.108*(header?vec2(u-2.5,v-1.):vec2(u-1.,fract(v)-.5));
        id=vec2(column*3.+(header?2.:floor(v)),row);
      }
      vec2 d=.5*dims-abs(dist);
      float strength=1.-smoothstep(.26,.93,max(fw.x/dims.x,fw.y/dims.y));
      piece=mix(.5,sfHash(id+vec2(4.7,5.3)),strength);
      float grain=sfHash(id+vec2(37.2,.73));
      // Chamfered pavers with localized damage rather than razor-cut lines.
      float rounding=(sidewalk?.0014:.005)+(sidewalk?.0044:.016)*smoothstep(.73,.965,grain)*(.46+grit.r);
      float corner=rounding-length(max(vec2(rounding)-d,vec2(0.)));
      float nearest=min(d.x,d.y);
      float chip=(.00012+.0015*chipNoise+.0063*grit.a)*(.41+piece)*(sidewalk?.46:1.);
      float damage=(max(0.,nearest-corner)*step(nearest,rounding)+chip)*nearDetail;
      if(!white)d=max(vec2(0.),d-damage);
      vec2 width=mosaic?vec2(.00142):sidewalk?vec2(.00178,.00102):vec2(.00255);
      width*=.71+.55*grain;
      if(sidewalk){
        // The pavers have settled unevenly. Fines partly fill some joints
        // while the more exposed long sides retain narrow shadow lines.
        width*=clamp(.99+.64*(grit.r-.5)+.66*(piece-.5),.56,1.45);
      }
      vec2 seam=sfLine(d,fw,width);
      vec2 bevel=sfLine(d,fw,width+(sidewalk?.00186:.00358))-seam;
      crevice=strength*(max(seam.x,seam.y)+.31*max(bevel.x,bevel.y));
      if(mosaic)crevice*=.77;
      if(sidewalk)crevice*=1.-.64*smoothstep(.47,.756,medium.r*.64+grit.r*.36);
      slope=sign(dist)*bevel*strength*.245;
      if(white){albedo*=1.-.23*crevice; n=normalize(ng+sfU*slope.x+sfV*slope.y);return;}
      rim=(1.-smoothstep(.003,sidewalk?.015:.045,min(d.x,d.y)))*nearDetail*(sidewalk?.52:1.);
      wear=nearDetail*(1.-smoothstep(0.,.014,min(d.x,d.y)))*(.3+.7*chipNoise);
      dust=(.16+.64*rim)*dirtMask+.31*rim*(.13+grit.r);
      cracks=grit.a*smoothstep(.745,.95,grain)*nearDetail*(sidewalk?.42:1.);
      float tint=piece-.5;
      float variation=mosaic?.103:k==5?.185:k==4?(sidewalk?.114:.116):.076;
      albedo*=1.+tint*variation;
      albedo+=tint*vec3(.015,.002,-.017)+(grain-.5)*strength*vec3(.014,.003,-.011);
      albedo*=1.-(sidewalk?.673:.548)*crevice-.31*cracks;
    }
    float fleck=(flake.r-.49)+(sidewalk?.32:.633)*(grit.g-.463)+(sidewalk?.088:.227)*(grit.b-.535);
    float pore=(1.-smoothstep(.14,.33,flake.r))*smoothstep(.45,.72,flake.a);
    if(k==14){
      bool north=uv.x< -56.7&&abs(uv.y+137.2)<6.96;
      bool sports=uv.x>77.5&&abs(uv.y-44.7)<2.58;
      bool crossRoad=abs(uv.y)<6.||abs(uv.y-48.55)<4.95||north||sports;
      bool west=uv.x<0.;
      float along=crossRoad?uv.x:uv.y;
      float centre=north?-137.2:sports?44.7:crossRoad?(uv.y<20.?0.:48.55):(west?-50.5:62.);
      float off=(crossRoad?uv.y:uv.x)-centre;
      float halfWidth=north?6.96:sports?2.58:crossRoad?(uv.y<20.?5.95:4.95):(west?7.5:3.);
      float wander=.076*sin(.087*along)+.087*(slow.r-.5);
      float groove=abs(abs(abs(off+wander)-halfWidth*.49)-.775);
      float kerb=abs(abs(off)-halfWidth);
      track=(1.-smoothstep(.051,.287,groove+.061*(flake.a-.5)))*(.52+.74*slow.r);
      dust=(1.-smoothstep(.03,.62,kerb+.117*(grit.r-.5)))*(.32+.74*dirtMask);
      cracks=max(sfField(rot*uv*.1114+vec2(.027,.035)*slow.r).a,max(medium.a*.50,grit.a*.21))*smoothstep(.31,.62,slow.r);
      float patches=smoothstep(.59,.646,medium.r*.58+slow.r*.42+grit.g*.034);
      albedo*=.983+.47*fleck+.17*(medium.r-.5)-.47*cracks-.105*patches-.065*track-.11*pore;
      albedo+=dust*vec3(.057,.036,.011);
      rough=clamp(.854+.24*(flake.a-.5)+.075*patches-.144*track+.053*cracks,.64,.986);
    }else{
      float mica=smoothstep(.667,.838,grit.g)*nearDetail;
      albedo*=1.+(sidewalk?.176:.271)*fleck+.089*(medium.r-.5)+.041*(slow.r-.5)+.048*(grit.r-.5);
      albedo*=1.-(sidewalk?.088:.141)*pore+.042*mica+.064*wear;
      albedo*=1.-dust*vec3(.093,.138,.175);
      if(sidewalk){
        float scour=smoothstep(.494,.778,medium.r*.48+grit.r*.31+flake.a*.21);
        albedo*=1.+.045*scour-.033*dirtMask;
      }
      rough=clamp((sidewalk?.789:.658)+.25*(flake.a-.5)+.18*(piece-.5)+.108*crevice+.071*dust-.127*wear,.41,.97);
    }
    vec2 micro=(flake.gb-.5)+(sidewalk?.18:.39)*(grit.gb-vec2(.463,.535));
    slope+=micro*(k==14?.314:sidewalk?.19:.167)+vec2(grit.r-.5,medium.r-.5)*.029;
    if(rain && sfFlat){
      // Reflect the sky in water filling small differences in slab height.
      // Joints retain moisture later than dry crowns and worn wheel paths.
      float field=slow.r*.604+medium.r*.274+grit.r*.102+flake.a*.02;
      float hollow=field-.045*(piece-.5)+.042*track+.014*rim;
      float dx=clamp(.64*fwidth(field),.003,.047);
      float puddle=smoothstep(.595-dx,.62+dx,hollow);
      float bank=smoothstep(.563-dx,.6+dx,hollow)*(1.-puddle);
      float moisture=hollow+.059*(flake.a-.5)+.031*(grit.b-.536)+.016*rim;
      float film=smoothstep(.342,.575,moisture);
      wet=mix(.026,.62,film)+.362*puddle+.068*bank;
      if(k==14)wet*=.7+.3*puddle;
      wet*=1.-.54*crevice*(1.-puddle);
      wet=clamp(wet+.071*cracks+.051*wear,0.,1.);
      albedo*=1.-(k==14?.446:.325)*(.16+.84*film)-.065*bank-.036*rim*film;
      float satin=clamp(.202+.105*(grit.r-.5)+.18*(flake.a-.5)+.053*rim+.039*bank,.122,.38);
      rough=mix(mix(rough,satin,film),.056+.029*(medium.r-.5),puddle);
      slope*=(1.-.98*puddle)*(1.-.38*film);
      slope+=vec2(grit.r-.5,medium.b-.535)*mix(.024,.009,puddle);
    }
    n=normalize(ng+sfU*slope.x+sfV*slope.y);
    return;
  }
  if(k==6 || k==1){
    // Keep fine masonry relief at walking distance. In the distance the
    // two filtered fields already contain the weathering at useful scale.
    float strength=1.-smoothstep(.024,.086,pitch);
    float joint=0.;
    vec2 lip=vec2(0.);
    vec4 mineral=vec4(.5);
    vec4 grain=sfField(mat2(.405,.17,-.17,.405)*uv+vec2(.64,.23));
    if(!white&&strength>0.)mineral=texture(uSurface,vec3(uv*1.14,1.));
    if(k==6){
      vec2 dim=vec2(.245,.065);
      vec2 b=(uv+.0026*(grain.gb-vec2(.48,.53))+.003*(mineral.gb-.5))/dim;
      b.x+=.5*mod(floor(b.y),2.);
      vec2 off=fract(b)-.5,d=dim*(.5-abs(off));
      vec2 lines=sfLine(d,fw,vec2(.0041));
      joint=mix(.118,max(lines.x,lines.y),strength);
      if(white){albedo*=1.-.139*joint;return;}
      lip=sign(off)*strength*.235*(sfLine(d,fw,vec2(.008))-lines);
      float tint=sfHash(floor(b))-.5;
      albedo*=1.+.215*strength*tint;
      albedo+=strength*tint*vec3(.014,-.013,-.021);
      albedo=mix(albedo,vec3(.728,.699,.644),joint*(.49+.34*(mineral.r-.5)));
    }
    float cloud=sfField(mat2(.127,.064,-.064,.127)*uv).r;
    float streak=sfField(uv*vec2(.645,.051)+vec2(.14,.12)*cloud).r;
    streak=mix(streak,sfField(uv*vec2(.245,.07)+.517).r,.48);
    float run=smoothstep(.55,.74,.31*grain.r+.69*streak);
    float splash=1.-smoothstep(.025,.43,p.y+.124*(grain.r-.5)+.096*(mineral.r-.5));
    float damp=1.-smoothstep(.04,1.22,p.y+cloud*.315);
    float weather=smoothstep(.47,.775,streak)*(.33+.73*cloud)+damp;
    float chalk=smoothstep(.64,.826,.27*mineral.r+.73*grain.r);
    float pore=(1.-smoothstep(.12,.27,mineral.r))*strength;
    float fracture=grain.a*smoothstep(.584,.813,cloud)*(k==6?.287:.086);
    albedo*=1.+(.136+.13*joint)*(mineral.r-.5)+.067*(grain.g-.48)+.062*(cloud-.5)-.066*weather;
    albedo*=1.-.118*pore-.082*splash-.064*run*(.43+cloud)+.026*chalk-fracture;
    albedo*=1.-damp*vec3(.023,.031,.054)*(.51+.75*mineral.r);
    if(rain)albedo*=1.-.087*splash-.047*run;
    rough=clamp((k==6?.839:.594)+.147*(cloud-.5)+.128*(mineral.a-.5)+.121*joint+.081*pore-.068*run,.43,.982);
    vec2 bump=lip+(.102+.17*joint)*(mineral.gb-.5)+.054*(grain.gb-vec2(.48,.53));
    n=normalize(ng+bump.x*sfU+bump.y*sfV);
    return;
  }
  if(k==7){
    mat2 turn=mat2(.743,-.669,.669,.743);
    float leafMask=smoothstep(.361,.657,sfField(uv*.157).r);
    vec3 shrub=mix(texture(uShrub,uv*.613).rgb,texture(uShrub,turn*uv*.73).rgb,leafMask);
    albedo=mix(albedo,shrub,.81)*mix(.74,1.04,clamp(.2+ng.y,0.,1.));
    n=normalize(ng+.59*((shrub.r-.237)*sfU+(shrub.g-.319)*sfV));
    rough=rain?.45:.696;
    return;
  }
  if(k==8){
    vec4 detail=sfField(uv*.177+vec2(.13,.51));
    mat2 rotate=mat2(.743,-.669,.669,.743);
    vec4 a=texture(uMaterials,vec3(uv*.387,4.));
    vec4 b=texture(uMaterials,vec3(rotate*uv*.452+vec2(.461,.347),4.));
    float groundMix=smoothstep(.316,.699,detail.r);
    vec4 blades=mix(a,b,groundMix);
    float shade=clamp(1.+1.724*(blades.r-.47)+.35*(detail.r-.5),.32,1.549);
    albedo*=shade*mix(.88,1.,clamp(.2+ng.y,0.,1.));
    vec2 relief=mix(a.gb-.5,transpose(rotate)*(b.gb-.5),groundMix);
    n=normalize(ng+.815*(relief.x*sfU+relief.y*sfV));
    rough=clamp(.282+.647*blades.a,.591,.963);
    return;
  }
  if(k==16 || k==35){
    // Paint follows the stump, leaving the deepest fissures exposed.
    // On main limbs longitudinal UVs follow the actual branch length.
    bool trunk=vUv.y>.5;
    vec2 treeUV=trunk?vec2(vUv.x,p.y*.727)+mat2(.016,.039,-.014,-.056)*p.xz:
                vUv.y>.002?vUv*vec2(1.,21.6):uv*vec2(1.73,.72);
    vec4 grain=texture(uBark,treeUV);
    vec4 chips=texture(uBark,treeUV*vec2(3.,2.71)+.318);
    float cloud=sfField((p.xy+p.z*vec2(.652,-.313))*.618).r;
    float valley=grain.a+.47*(chips.a-.39)+.27*(cloud-.5);
    float bristle=.46*(chips.r-.48)+.42*(grain.r-.48)+.21*(cloud-.5);
    float transition=.068+min(.23,fwidth(vUv.y));
    float paint=smoothstep(.5-transition,.5+transition,2.*vUv.y-1.+bristle);
    float lime=paint*smoothstep(.51,.61,vUv.y)*(1.-smoothstep(.356,.598,valley));
    float patina=.63*(grain.r-.48)+.31*(chips.r-.48)-.26*(grain.a-.39)+.24*(cloud-.5);
    if(k==35){
      float scale=smoothstep(.424,.574,.69*cloud+.31*grain.r);
      albedo=mix(vec3(.397,.351,.26),vec3(.747,.716,.658),scale);
    }
    albedo=mix(albedo,vec3(.818,.8,.764),lime);
    albedo*=1.+patina*(1.-.13*lime)-(rain?.119:0.);
    vec2 slope=(grain.gb-.5)+.377*(chips.gb-.5);
    vec3 across=trunk?normalize(vec3(ng.z,.0001,-ng.x)):sfU;
    n=normalize(ng+(across*slope.x+sfV*slope.y)*(k==35?.69:1.14));
    rough=clamp(.74+.178*grain.a+.059*lime-(rain?.17:0.),.51,.98);
    return;
  }
  if(k==20||k==43){
    bool turn=false;
    #ifdef SHADER_TYPE
    {
      // The longer side of a plank's UV rectangle defines the grain.
      // Compare the two projected lengths before dividing by the common
      // Jacobian determinant, which also keeps edge-on slats well behaved.
      vec2 sx=dFdx(vUv),sy=dFdy(vUv),dx=dFdx(uv),dy=dFdy(uv);
      vec2 width=max(abs(dx*sy.y-dy*sx.y),abs(dy*sx.x-dx*sy.x));
      turn=width.y>width.x;
    }
    #endif
    vec2 chart=turn?uv.yx:uv;
    vec4 cloud=sfField(chart*vec2(.432,.83));
    vec2 t=chart.yx*vec2(1.12,.572);
    vec4 grain=texture(uMaterials,vec3(t,3.));
    vec2 shift=grain.bg-.5;
    float wetEdge=rain?1.-smoothstep(.03,.55,p.y+.06*cloud.r):0.;
    float dry=.29*(cloud.r-.5)+.093*(cloud.g-.48);
    float wear=smoothstep(.58,.756,cloud.r);
    float sunBleach=.065*wear+.057*float(sfFlat);
    albedo*=1.+2.43*(grain.r-.197)+dry-.13*wetEdge;
    albedo=mix(albedo,vec3(.79,.73,.63),sunBleach);
    if(turn)shift=shift.yx;
    n=normalize(ng+1.34*(sfU*shift.x+sfV*shift.y));
    rough=clamp(.517+.79*(grain.a-.892)+.137*wear-.095*wetEdge,.295,.77);
  }
}
`;
