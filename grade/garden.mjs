import {winterBatch} from './winterBotany.mjs';
// 绿化地被。独立随机序列让各个种植槽的造型不受建筑或树阵调整影响。
export function garden({face,group,tone,K,blender,map,plants,emit}) {
  const {sin,cos,floor,ceil,max,min,PI}=Math, tau=PI*2;
  const patches=new Map(), hedges=map.filter(b=>b[4]===0);
  map.forEach((b,i)=>{
    // Exclude the water channel and the empty wood-lined dry fountains.
    if(b[4]>=2)return;
    const cell=floor((b[0]+4)/22)+'_'+floor((b[1]+6)/22);
    if(!patches.has(cell))patches.set(cell,[]);
    patches.get(cell).push([b,i]);
  });
  let seed=0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const r=(a,b)=>a+(b-a)*rnd(),pick=list=>list[floor(list.length*rnd())];
  const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
  const lateral=(p,a,reach,dh)=>[p[0]+cos(a)*reach,p[1]+dh,p[2]+sin(a)*reach];
  // Single-leaf geometry. The petiole is slightly sunk into its parent surface.
  function leaflet(c,p,a,len,rise,halfWidth,k=K.plain){
    let tip=lateral(p,a,len,rise),mid=lerp(p,tip,r(.4,.64));
    const side=a+PI/2,twist=r(-.37,.37)*halfWidth;
    face(c,k,p,lateral(mid,side,halfWidth,twist),tip,lateral(mid,side,-halfWidth,-twist));
  }
  function sprig(p,a,scale,c,side){
    let count=blender?2:(rnd()<.42?2:3);
    const base=r(.94,1.19),s=scale*r(.82,1.22);
    for(let j=0;j<count;j++){
      let turn=side?r(-1.15,1.15):j*2.38+r(-.3,.3);
      let t=s*r(.057,.112),dh=side?r(-.85,.85)*t:r(.018,.076)*s;
      leaflet(tone(c,base*r(.91,1.15)),p,a+turn,t,dh,t*r(.18,.41));
    }
  }
  function blossom(p,color){
    let a=tau*rnd(),b=lateral(p,a,.019,r(.074,.143));
    face(0x73883b,K.plain,p,lateral(p,a+1.6,.006,0),b);
    let n=blender?4:6,s=r(.018,.032);
    for(let i=0;i<n;i++){
      let t=a+i*tau/n;
      leaflet(tone(color,r(.91,1.06)),b,t,s,r(.004,.012),s*.56);
    }
    face(0xeac26b,K.plain,lateral(b,a,.008,.006),lateral(b,a-2.1,.008,.006),lateral(b,a-4.2,.008,.006));
  }
  // Layered clipped shrubs. No straight, level top surface or continuous hard edge.
  function hedge([x,z,w,d,type,h,border,c],level){
    const alongX=w>d,L=max(w,d),W=min(w,d);
    if(border==null)border=W<.56||L<1.52;
    if(!h)h=border?(W<.56?.39:.46):z< -43?.55:.58;
    if(!c)c=0x6e8537;
    const angle=alongX?0:PI*.5;
    const world=(u,y,v)=>alongX?[x+u,y,z+v]:[x-v,y,z+u];
    const step=blender?.39:.214;
    const rows=max(2,ceil(L/step*Math.sqrt(level)));
    const cols=blender?2:W<.55?2:3;
    const extra=blender?1.37:1.;
    let prev,phase=r(0,tau);
    for(let i=0;i<=rows;i++){
      let end=i===0||i===rows;
      let u=(i/rows-.5)*L+(end?Math.sign(i-1)*.022:r(-.24,.24)*L/rows);
      const y=h*1.073+r(.017,.052)+.018*sin(u*4.6+phase);
      const roll=border?.045:.084;
      let cross=[];
      const skirt=(s)=>{
        const a=world(u,border?h*.715+r(-.02,.045):r(.204,.254),s*(W/2+r(.006,.055)));
        const b=world(u,y-roll-r(.016,.051),s*(W/2+r(.046,.112)*(border?.59:1)));
        const c=world(u,y-r(.011,.04),s*(W/2+.009));
        return s<0?[a,b,c]:[c,b,a];
      };
      cross.push(...skirt(-1));
      for(let j=1;j<cols;j++)cross.push(world(u,y+r(.003,.042),W*(j/cols-.5)+r(-.029,.029)));
      cross.push(...skirt(1));
      if(prev){
        let last=cross.length-2;
        for(let j=0;j<=last;j++){
          let lower=j===0||j===last, side=j<2||j>last-2;
          let tint=lower?.82:side?.94:1.;
          let A=prev[j],B=prev[j+1],C=cross[j+1],D=cross[j];
          // Triangles keep the irregular vertices on their foliage surface.
          face(tone(c,r(.95,1.055)*tint),K.hedge,A,B,C);
          face(tone(c,r(.95,1.055)*tint),K.hedge,A,C,D);
          let count=(lower?2.36:side?2.32:2.47)*(border?.91:1)*Math.sqrt(level);
          if(blender)count*=.82;
          for(let l=floor(count+rnd());l>0;l--){
            let q=rnd(),s=rnd();
            let p=s<q?lerp(lerp(A,B,q),C,s):lerp(lerp(A,D,s),C,q);
            if(!lower)p[1]-=.008;
            let dir=side?angle+(j<2?-1:1)*PI/2:tau*rnd();
            sprig(p,dir,extra*(border?.69:1),tone(c,lower?.91:1),side);
          }
        }
      }
      if(end){
        let base=world(u,0.5*(cross[0][1]+y),0);
        const sign=i===0?-1:1;
        for(let j=0;j<cross.length;j++){
          let A=cross[j],B=cross[(j+1)%cross.length];
          face(c,K.hedge,base,sign<0?B:A,sign<0?A:B);
          for(let n=0;n<(blender?2:5);n++){
            let p=lerp(base,lerp(A,B,rnd()),Math.sqrt(rnd()));
            sprig(p,angle+(sign<0?PI:0),extra*(border?.62:1),c,true);
          }
        }
      }
      prev=cross;
      if(border && !end && !blender && sin(.8+u*4.+phase)>.18){
        const hue=pick([0xf7e8c2,0xfcf2de,0xdfa077,0xd8756c]);
        let ax=r(-W*.23,W*.23);
        for(let j=0;j<4;j++){
          let p=world(u+r(-.097,.097),y-.066,ax+r(-.049,.049));
          blossom(p,hue);
        }
      }
    }
  }
  function tuft(x,z,c,size,n,wide=false){
    const start=tau*rnd(),s=size*r(.72,1.23);
    for(let j=0;j<n;j++){
      const a=start+j*2.4+r(-.42,.42);
      let p=[x+r(-.012,.012),.169,z+r(-.012,.012)],h=s*r(.047,.097);
      let dx=r(.28,1.16)*h,w=s*r(.005,.013);
      if(!wide){
        const b=lateral(p,a+PI/2,w,0),d=lateral(p,a+PI/2,-w,0);
        face(tone(c,r(.84,1.22)),K.plain,d,b,lateral(p,a,dx,h));
      }else{
        // Curved blades of broadleaf ground cover, darker at the foot.
        let tip=lateral(p,a,dx*1.58,h*r(.57,1.03));
        let middle=lateral(p,a,dx*.74,h*.81);
        let L=lateral(middle,a+PI/2,w,.003),R=lateral(middle,a-PI/2,w,-.003);
        face(tone(c,r(.84,1.01)),K.plain,p,L,R);
        face(tone(c,r(1.0,1.21)),K.plain,L,tip,R);
      }
    }
  }
  function turf([x,z,w,d],level){
    const muted=pick([0x8c9d56,0x819444,0x748d48,0x94a255]);
    const beds=hedges.filter(([u,v,W,D])=>Math.abs(u-x)<(w+W)/2&&Math.abs(v-z)<(d+D)/2);
    function free(u,v){return !beds.some(([X,Z,W,D])=>Math.abs(u-X)<W*.5+.039&&Math.abs(v-Z)<D*.5+.039)}
    let sum=floor((w-.18)*(d-.18)*level*(blender?3.3:12.7));
    for(let i=0;i<sum;i++){
      let u=x+(w-.22)*r(-.5,.5),v=z+(d-.22)*r(-.5,.5);
      if(!free(u,v))continue;
      let wave=.5+.25*sin(u*3+v*6)+.25*sin(u*2.16-v*1.86);
      let hue=tone(muted,.85+wave*.24);
      if(wave>.62 && rnd()<.136)tuft(u,v,pick([0x537333,0x759536,0x6c853b]),r(1.34,2.07),blender?5:8,true);
      else tuft(u,v,hue,r(.73,1.04)*(blender?1.32:1),rnd()<.5?4:6);
    }
    for(const [u,v] of plants){
      if(Math.abs(u-x)>w/2-.15||Math.abs(v-z)>d/2-.15)continue;
      let n=blender?6:14;
      for(let j=0;j<n;j++){
        let a=j*tau/n+r(-.24,.24),rad=r(.156,.378);
        let X=u+rad*cos(a),Z=v+rad*sin(a);
        if(Math.abs(X-x)>w/2-.142||Math.abs(Z-z)>d/2-.142||!free(X,Z))continue;
        tuft(X,Z,pick([0x526937,0x7b9643,0x607e33]),r(1.3,2.2),blender?6:9,true);
      }
    }
  }
  for(const [id,areas] of patches){
    group('08 景观/地被细节 '+id);
    for(const [b,i] of areas){
      seed=0x592af^Math.imul(i+1,1664525);
      const level=b[0]>66?.12:b[1]<-45?.62:1.;
      if(b[4]===0)hedge(b,level);
      else turf(b,level);
    }
  }

  // In winter the clipped boxwood still has leaves. Brown outer growth
  // catches the light above the dull green shadowed core. The rose canes,
  // sedges and litter are confined to the open parts of each planting bed.
  if(!emit&&!blender)return;
  const unit=(x,y,z)=>{
    const m=Math.hypot(x,y,z)||1;return [x/m,y/m,z/m]
  };
  const baseY=.177;
  for(const [id,areas] of patches){
    const batch=winterBatch({face,group,blender,emit,tone,K},'23 冬季/地被细节 '+id);
    const {vertex,quad,card}=batch;

    // Curved three-dimensional strands cross the fine painted blades.
    // Taper the ribbon, darken the foot and twist its free end.
    function strand(p,a,size,reach,tip,color,width,wind,rush){
      const segments=blender?3:4;
      let prev;
      for(let i=0;i<=segments;i++){
        const t=i/segments,turn=a+t*.72;
        const h=size*(2*t*(1-t)*(rush?.65:1.35)+t*t*tip);
        const pt=lateral(lateral(p,a,reach*t*(.29+.71*t),h),a+1.57,wind*t*t,0);
        const w=width*(1-.93*t*t);
        const l=lateral(pt,turn+1.57,w,t*w*.48),q=lateral(pt,turn-1.57,w,-t*w*.48);
        if(blender){
          if(prev)face(color,K.plain,prev[0],prev[1],q,l);
          prev=[l,q]
        }else{
          const n=unit(cos(turn),t*1.4,sin(turn));
          const c=tone(color,.61+.54*t);
          const start=vertex(l,n,c,K.plain);
          vertex(q,n,tone(c,.91),K.plain);
          if(i)quad(prev,prev+1,start+1,start,true);
          prev=start
        }
      }
    }
    function blades(x,z,height,brush=false){
      const s=height,base=r(0,tau),amount=brush?3:7;
      // The stems spread in azimuth and lean outward. The same geometry
      // also casts its cut-out silhouette into the sun shadow map.
      for(let i=0;i<amount;i++){
        const a=base+i*2.4+r(-.27,.27),size=s*r(.86,1.33);
        const offset=brush?r(.036,.129):r(.037,.206);
        const p=lateral([x,baseY-.063,z],a,offset*s,0);
        const w=(brush?.95:1.72)*s*r(.81,1.19);
        const d=r(.054,brush?.282:.243)*s;
        const tint=tone(brush?0xfff0d5:0xffefd9,r(.71,1.077));
        card(brush?13:i===3&&rnd()<.39?12:pick([10,11]),p,
          [d*cos(a),size,d*sin(a)],[-w*sin(a),r(-.067,.065),w*cos(a)],
          tint,unit(cos(a),.87,sin(a)),i>=4,rnd()<.5)
      }
      const n=brush?7:16;
      for(let i=0;i<n;i++){
        const a=base+i*2.41+r(-.34,.41);
        const p=lateral([x,baseY-.018,z],a,s*r(.01,.18),0);
        const seedHead=!brush&&rnd()<.21;
        const size=r(.67,1.173)*s;
        const reach=size*(brush?r(.143,.464):seedHead?r(.19,.47):r(.36,1.024));
        const top=brush?r(.62,1.05):seedHead?r(.75,1.24):r(.04,.54);
        const c=brush?pick([0x724636,0x5f392b,0x805846]):pick([0xffdf9c,0xcead76,0xb5915b,0xe6c991,0xc6a377]);
        const width=brush?.0061:r(.0023,.0057),wind=r(-.23,.21)*size;
        if(!blender||i<7)strand(p,a,size,reach,top,c,blender?.017:width,wind,brush||seedHead)
      }
    }
    function flecks(x,z,size,detail=true){
      const a=r(0,tau),w=r(.71,1.12)*size;
      const d=r(-.38,.28)*size;
      const n=unit(-sin(a)*.21,1,cos(a)*.21);
      card(pick([14,15]),[x,baseY+r(.004,.02),z],[size*cos(a),d,size*sin(a)],
       [w*sin(a),r(-.16,.19)*w,-w*cos(a)],tone(0xfff2db,r(.65,1.1)),n,detail,rnd()<.5)
    }
    function clippings([x,z,w,d,type,h,border,c],level){
      if(border||blender)return;
      const alongX=w>d,L=max(w,d),W=min(w,d);
      const world=(u,y,v)=>alongX?[x+u,y,z+v]:[x-v,y,z+u];
      const a=alongX?0:PI*.5,phase=r(0,tau);
      const count=ceil(L*(level>.5?5.82:2.29));
      const mature=pick([0x86663b,0x735632,0x7e6839,0x705e31,0x775839]);
      const leafColor=c||0x6e8537;
      let prev;
      for(let i=0;i<=count;i++){
        const u=(L+.056)*(i/count-.5),top=h*1.073+r(.028,.071)+.019*sin(phase+u*2.21);
        const row=[];
        for(const s of [-1,1]){
          const reach=W*.5+r(.034,.072);
          const ring=[[s*reach,.135],[s*(reach+.023),top-.089],[s*(reach-.042),top+r(-.012,.024)]];
          const angle=a+s*PI/2;
          for(const [j,[v,y]] of ring.entries()){
            const n=unit(cos(angle),[.04,.62,2.25][j],sin(angle));
            row.push(vertex(world(u,y,v),n,tone(leafColor,[.68,.93,1.061][j]),K.hedge))
          }
          // Short woody shoots protrude below and above the sheared line.
          const dir=angle+r(-.41,.41),wide=r(.269,.638),rise=top-.151+r(-.041,.041);
          const foot=world(u,.167,s*(reach+r(-.046,.017)));
          card(13,foot,[.053*cos(dir),rise,.053*sin(dir)],[-wide*sin(dir),r(-.026,.027),wide*cos(dir)],
           tone(0xffefd5,r(.83,1.05)),unit(cos(dir),.32,sin(dir)),true,rnd()<.5);
          // Small cut shoots follow the rolled shoulder instead of ending
          // the hedge in a perfectly straight line against the paving.
          if(level>.5){
            const edge=world(u,top-.065,s*(reach-.024));
            const angle=dir+.66*sin(i*1.973+phase);
            card(13,edge,[.076*cos(angle),.139+.034*sin(i*2.64),.076*sin(angle)],
              [-.291*sin(angle),.042*cos(i*4.11),.291*cos(angle)],0xf0f1cd,
              unit(cos(angle),1.15,sin(angle)),true,i%2===0)
          }
          for(let j=0;j<(level>.5?5:2);j++){
            const q=j===0?-.06:r(-W*.47,.007),height=top+r(-.034,.008);
            const p=world(u+r(-.087,.087),height,s*(reach+q));
            const az=r(0,tau),sz=r(.029,.053),n=unit(cos(az),1.16,sin(az));
            const color=tone(mature,r(.83,1.33));
            const start=vertex(p,n,tone(color,.78),K.plain);
            vertex(lateral(p,az+.67,sz*.61,.025),n,color,K.plain);
            vertex(lateral(p,az,sz,.043),n,tone(color,1.18),K.plain);
            vertex(lateral(p,az-.69,sz*.57,.022),n,color,K.plain);
            quad(start,start+1,start+2,start+3,true)
          }
        }
        if(prev){
          const order=[0,1,2,5,4,3];
          for(let j=1;j<order.length;j++){
            const l=order[j-1],q=order[j];
            quad(prev[l],prev[q],row[q],row[l])
          }
        }
        if(i===0||i===count){
          const dir=a+(i===0?PI:0),normal=[cos(dir),0,sin(dir)];
          const end=row.map((v,j)=>batch.copyVertex(v,tone(leafColor,.72+.118*(j%3)),K.hedge,normal));
          for(let j=0;j<2;j++){
            const order=[end[j],end[j+1],end[j+4],end[j+3]];
            if(i===0)order.reverse();
            quad(...order)
          }
          for(let j=0;j<7;j++){
            const p=world(u,.148,(j/6-.5)*W);
            card(13,p,[.09*cos(dir),top-.106+r(-.055,.019),.09*sin(dir)],
              [-.491*sin(dir),r(-.026,.027),.491*cos(dir)],0xffecd4,normal,true,rnd()<.5)
          }
        }
        prev=row
      }
    }
    function dryBed([x,z,w,d],level){
      const inside=hedges.filter(([X,Z,W,D])=>Math.abs(X-x)<(W+w)/2&&Math.abs(Z-z)<(D+d)/2);
      const trees=plants.filter(([X,Z])=>Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2);
      function free(u,v,pad=.04){
        return Math.abs(u-x)<w*.5-.11&&Math.abs(v-z)<d*.5-.11&&
          !inside.some(([X,Z,W,D])=>Math.abs(u-X)<W*.5+pad&&Math.abs(v-Z)<D*.5+pad)
      }
      const east=s=>Math.abs(x-s)<.71;
      const tuftBed=z>-40&&z<0&&(east(40.18)||east(45.08)||east(50.21)||east(-29.68));
      const flowerBed=z>-40&&z<42&&(east(-35.26)||east(15.4)||east(20.3)||east(25.3)||east(27.4));
      const edgeGrass=z>-40&&z<42&&x<56;
      if(tuftBed||flowerBed||edgeGrass){
        const rows=east(-29.68)?ceil(w/.426):tuftBed?ceil(w/.792):flowerBed?2:1;
        const cols=ceil(d/(east(-29.68)?.45:tuftBed?.673:flowerBed?.824:1.47));
        const seedPhase=r(0,tau);
        for(let j=0;j<cols;j++)for(let row=0;row<rows;row++){
          const t=(j+r(.16,.92))/cols;
          const u=x+(w-.39)*((row+r(.19,.77))/rows-.5);
          const v=z+(d-.21)*(t-.5);
          if(!free(u,v,.089)||trees.some(([X,Z])=>Math.hypot(u-X,v-Z)<.247))continue;
          const wave=.48+.32*sin(v*1.15+seedPhase)+.187*sin(v*2.83+u);
          const brush=flowerBed&&wave>.41;
          if(tuftBed&&east(-29.68)&&wave>-.04)blades(u,v,r(.451,.714));
          else if(tuftBed&&wave>.14)blades(u,v,r(.461,.82));
          else if(brush)blades(u,v,r(.56,.938),true);
          else if(flowerBed&&wave>.172||edgeGrass&&wave>.77)blades(u,v,r(.325,.612))
        }
      }
      if(blender)return;
      const area=w*d*level;
      // Drifted leaves and flattened fragments of straw concentrate near
      // the leeward kerb, with smaller, isolated clumps in the open lawn.
      const count=ceil(area*4.87);
      for(let j=0;j<count;j++){
        const side=rnd()<.5?-1:1;
        const q=rnd()<.61?(1.-rnd()**2)*.5:rnd()*.5;
        const X=x+(w-.29)*q*side,Z=z+r(-.5,.5)*(d-.31);
        if(!free(X,Z))continue;
        const edge=Math.abs(X-x)>(w*.5-.36);
        const size=r(.06,.19);
        const a=r(0,tau);
        const hh=sin(3.73*X)*sin(1.46*Z)>.17?r(.079,.155):r(.047,.089);
        card(pick([10,11]),[X,baseY-.017,Z],[.028,hh,.033],
          [cos(a)*size*1.63,0,sin(a)*size*1.63],tone(0xd2bf8b,r(.71,1.13)),[0,1,0],true,rnd()<.5);
        let leaves=edge?floor(r(2.9,6.26)):rnd()<.36?floor(r(1,4.92)):0;
        for(let i=0;i<leaves;i++){
          const u=X+r(-.174,.174),v=Z+r(-.239,.239);
          if(free(u,v,0))flecks(u,v,r(.071,.177))
        }
      }
      for(const [u,v] of trees){
        for(let i=0;i<39;i++){
          const a=r(0,tau),d=r(.15,.683),X=u+d*cos(a),Z=v+d*sin(a);
          if(free(X,Z,0))flecks(X,Z,r(.064,.169))
        }
      }
      // Wind piles litter behind the long kerb. Curled edges and overlaps
      // catch grazing light without putting leaves on the pedestrian strip.
      if(level>.5){
        const N=ceil(d/4.91);
        for(let j=0;j<N;j++){
          const verge=x+(rnd()<.68?1:-1)*(w*.5-r(.143,.43));
          const pile=z+d*((j+r(.04,.97))/N-.5);
          for(let i=0;i<39;i++){
            const u=verge+r(-.178,.189),v=pile+r(-.61,.61)*r(.18,1);
            if(free(u,v,0))flecks(u,v,r(.068,.145))
          }
        }
      }
    }
    for(const [b,i] of areas){
      seed=0xbca91^Math.imul(i+7,769639);
      const level=b[0]>66?.091:b[1]<-41?.51:1;
      if(b[4]===0)clippings(b,level);
      if(b[4]===1)dryBed(b,level)
    }
    batch.close()
  }
}
