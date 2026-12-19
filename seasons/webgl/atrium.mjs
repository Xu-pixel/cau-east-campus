// South entrance glazing. The laminated fixed panes stay cool and dark,
// and the lower door leaves look into a lit, recessed vestibule at dusk.
export const vestibuleGLSL=`
float doorLine(float v,float w){
 float a=clamp(.75*fwidth(v),.00042,.067);
 return 1.-smoothstep(w-a,w+a,abs(v));
}
vec3 vestibule(vec3 p,vec3 V,vec3 n,vec3 env,bool door,bool evening){
 float cosine=clamp(abs(dot(V,n)),0.,1.);
 float f=pow(1.-cosine,4.);
 vec2 uv=p.xy;
 float column=hs(vec2(floor((p.x+10.78)*1.502),floor(p.y*.39)));
 float delta=.925+.141*column;
 // Sunlit sky over the darker ground reflection. The transoms are continuous
 // across the opening. Tint varies per laminated unit, not per pixel.
 vec3 absorb=evening?vec3(.34,.49,.63):vec3(.276,.426,.572);
 float rise=smoothstep(.9,9.7,p.y);
 vec3 mirror=env*absorb*delta*((evening?.38:.58)+.41*f);
 vec3 blue=evening?vec3(.006,.014,.023):vec3(.009,.023,.038);
 vec3 under=blue*(.55+rise*.76+.28*column);
 if(!door){
   float edge=smoothstep(.0,.32,min(p.x+10.78,5.1-p.x));
   float fascia=1.-.52*smoothstep(3.13,3.32,p.y)*(1.-smoothstep(3.91,4.03,p.y));
   return (under+mirror*(.82+.21*rise))*(.73+.27*edge)*fascia;
 }
 // Parallax and dark mullions in the inner set of doors. No retail fascias
 // or bookshelves are visible from the plaza.
 vec3 ray=-V;
 vec3 q=p+ray*max(0.,(-50.29-p.z)/min(ray.z,-.01));
 float bay=fract((q.x-1.22)*1.023);
 float member=doorLine(bay-.5,.029);
 float rail=max(doorLine(q.y-1.09,.024),doorLine(q.y-2.84,.058));
 vec3 colour=vec3(.79,.866,.849)*(.91+.084*hs(vec2(floor(q.x),1.)));
 float clear=step(abs(q.x-1.22),3.96)*step(.05,q.y)*step(q.y,3.05);
 vec3 room=mix(vec3(.215,.246,.247),colour*(.71+.23*smoothstep(.26,2.91,q.y)),clear);
 room*=1.-max(member,rail)*.72;
 if(q.y>3.05||q.y<.05){
   vec3 pt=p+ray*((q.y>3.05?3.09:.03)-p.y)/((abs(ray.y)<.001)?.001:ray.y);
   float ceiling=step(3.05,q.y);
   room=mix(vec3(.209,.239,.246),vec3(.544,.583,.568),ceiling);
   float rim=doorLine(fract((pt.x-1.22)*.329)-.5,.027)*doorLine(fract(pt.z*.49)-.5,.28);
   room+=vec3(1.1,1.01,.88)*rim*(.129+ceiling*.94);
   room*=1.-.142*doorLine(fract(pt.x*1.6)-.5,.011);
 }
 // The second row of glass catches narrow wall returns and cove lights.
 // Keep the upper fixed glazing outside this brighter band.
 vec3 inner=p+ray*max(0.,(-55.61-p.z)/min(ray.z,-.01));
 float ix=inner.x-1.2;
 float sideWall=smoothstep(3.1,5.9,abs(ix));
 float joint=doorLine(fract((ix+.26)*.626)-.5,.024);
 float cove=doorLine(inner.y-3.74,.052);
 float jamb=doorLine(abs(ix)-3.53,.142);
 float litPanel=.44+.43*pow(.5+.5*cos(ix*2.74),2.);
 vec3 reflected=mix(vec3(.65,.735,.756),vec3(.46,.388,.273),sideWall)*litPanel;
 reflected*=1.-.73*jamb-.26*joint;
 reflected+=vec3(1.7,1.51,1.23)*cove;
 float share=.32+.28*(1.-smoothstep(3.8,17.,length(V.z*(cameraPosition-p))));
 room=mix(room,reflected*max(.14,1.-.65*member),clear*share);
 room*=.68+.32*smoothstep(.06,1.1,p.y);
 float through=evening?.886:.042;
 vec3 glazing=(mirror*(evening?1.07:.75)+under*.66);
 return glazing+room*through*(1.-f*.76)*(.88+.13*column);
}
`;
