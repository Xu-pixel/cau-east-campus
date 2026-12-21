fn shootVertex(p:vec3f,b:vec4f,root:vec4f,u:vec3f,v:vec3f,eye:vec3f,wind:vec4f)->vec3f{
 let z=normalize(cross(u,v))*min(length(u),length(v));
 let basis=mat3x3f(u,v,z);
 let anchor=root.xyz+basis*(p-b.xyz);
 let range=distance(anchor,eye);
 let fade=1.-smoothstep(.53*wind.z,wind.z,range);
 // A twig is rooted in the same fork as its atlas representation. The
 // whole crown flexes first, then the petiole pivots about its base.
 let g=air(anchor,wind);
 let local=sin(4.3*wind.x+b.w+dot(anchor,vec3f(.67,1.8,.54)));
 let compliance=.12*smoothstep(.06,.96,p.y-b.y);
 let sway=g*(.058*smoothstep(.65,6.,anchor.y)+compliance)*select(1.,.54,root.w>7.5);
 let elastic=wind.w*wind.y*(.21+.774*length(g))*local;
 let pivot=basis*b.xyz;
 let bent=pivot+elastic*(.26*cross(normalize(u),pivot)+.124*cross(normalize(v),pivot));
 // Modulate individual blade area across the transition instead of
 // collapsing an entire tree into its trunk.
 var result=anchor+bent*sqrt(fade)+sway;
 if(b.w==0.){result=anchor+pivot*fade+sway;}
 return result;
}
