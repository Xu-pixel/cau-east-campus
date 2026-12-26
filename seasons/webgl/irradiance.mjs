// Match the offline volume continuously across the packed vertical slices.
export const lookupIndirect=`
uniform sampler2D uRadiance;
vec4 diffuseLayer(vec2 q,float id){
 vec2 uv=clamp(q,.004,.996);
 vec4 sampleLight=textureLod(uRadiance,vec2(uv.x,(uv.y+id)*(152./2048.)),0.);
 return vec4(sampleLight.rgb*sampleLight.rgb*1.05725,sampleLight.a);
}
vec4 field(vec3 pos){
 vec2 q=(pos.xz+vec2(204.,176.))/vec2(432.,456.);
 vec2 edge=min(q,1.-q);
 float fade=smoothstep(.003,.022,min(edge.x,edge.y))*(1.-smoothstep(29.,36.,pos.y));
 float y=clamp((sqrt(1.1236+.76*max(0.,pos.y-.65))-1.06)/.38,0.,10.999);
 vec4 value=mix(diffuseLayer(q,floor(y)),diffuseLayer(q,floor(y)+1.),fract(y));
 return mix(vec4(0.,0.,0.,1.),value,fade);
}`;
