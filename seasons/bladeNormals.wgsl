fn surfaceOf(v:vec3f,root:vec4f,axis:vec4f)->vec4f{
// Interpolate smooth, folded leaf normals in object space. Screen derivatives
// of world coordinates lose precision when a blade spans only a few pixels.
 let id=root.w*96.317+v.z*2.09467;
 let r=fract(vec4f(id)*vec4f(.126247,.71467,.471632,1.82148));
 let a=root.w*6.283185+v.z*2.399963+r.y*.717;
 let t=v.x;
 if(axis.w>1.){
   let n=normalize(normalize(axis.xyz)+vec3f(.0,.16,.0));
   let right=normalize(cross(n,select(vec3f(.0,1.,0.),vec3f(1.,0.,0.),abs(n.y)>.896)));
   let along=normalize(cross(right,n));
   let u=right*cos(a)+along*sin(a);
   let sideways=along*cos(a)-right*sin(a);
   let lengthwise=u+n*(.58+.41*r.z-1.07*t);
   let across=sideways+n*((r.w-.5)*1.02+.3*(t-.5)-.355*v.y);
   return vec4f(normalize(cross(lengthwise,across)),r.z);
 }
 let bend=(.18+r.w*.641)*(.22+1.64*t);
 let slope=normalize(vec3f(cos(a)*bend,1.-1.235*t*t*(.18+r.w*.641),sin(a)*bend));
 let angle=a+(r.x-.5)*2.2*t;
 let width=vec3f(-sin(angle),.145*v.y,cos(angle));
 return vec4f(normalize(cross(width,slope)),r.z);
}
