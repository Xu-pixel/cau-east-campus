fn sprout(v:vec3f,root:vec4f,axis:vec4f,eye:vec3f,climate:vec4f,age:f32,edge:f32,weather:vec4f)->vec3f{
 let hedge=axis.w>=1.;
 let t=v.x;
 let d=length(root.xyz-eye);
 let id=root.w*96.317+v.z*2.09467;
 let r=fract(vec4f(id)*vec4f(.126247,.71467,.471632,1.82148));
 let a=root.w*6.283185+v.z*2.399963+r.y*.717;
 let dir=vec2f(cos(a),sin(a));
 let axisN=normalize(axis.xyz);
 let loft=smoothstep(.0,.97,fract(axis.w));
 let cut=select(20.42,16.64,hedge);
 let fidelity=1.-smoothstep(cut*.64,cut,d);
 let lod=1.-smoothstep(.56,1.,fract(axis.w)*pow(max(.0,d-.7),2.)/select(11.6,20.,hedge));
 let dry=.5+.275*sin(root.x*6.7+root.z*2.9)+.225*cos(root.z*9.23-root.x*4.61);
 let fray=smoothstep(.24,.82,dry+.29*(root.w-.5));
 let compress=clamp(edge*fray*age,0.,1.);
 let scale=fidelity*lod*select(1.-compress*.827,1.+age*(dry-.5)*.435,hedge);
 var offset=vec3f(0.);
 if(hedge){
   let n=normalize(axisN+vec3f(.0,.16,.0));
   let right=normalize(cross(n,select(vec3f(.0,1.,0.),vec3f(1.,0.,0.),abs(n.y)>.896)));
   let along=normalize(cross(right,n));
   let u=right*dir.x+along*dir.y;
   let sideways=along*dir.x-right*dir.y;
   let len=(.032+.032*r.x)*(.77+.47*root.w);
   let width=(.247+.122*r.y)*len;
   let fold=.185*(1.-v.y*v.y);
   let twig=n*((.009+.057*fract(root.w*126.01))*(.11+.89*v.z/7.));
   let arc=t*(.58+.41*r.z)-t*t*.535;
   let taper=.015+.985*pow(max(.0,4.*t*(1.-t)),.685)*(.835+.314*t);
   let tilt=(r.w-.5)*1.02+.3*(t-.5);
   offset=twig+len*(u*(t+.01)+n*arc)+((sideways+n*tilt)*v.y+n*fold)*taper*width;
   offset+=.012*(along*sin(id*4.07)+right*cos(id*6.16));
   let breeze=air(root.xyz,weather);
   offset+=breeze*(.007*t*t+.0024)*weather.w;
   return root.xyz+offset*scale-.004*n;
 }
 let tuft=.5+.25*sin(root.x*3.1+root.z*1.4)+.25*cos(root.z*5.6-root.x*2.7);
 let winter=climate.x>2.5;
 let snow=climate.y==3.;
 let lengthScale=select(mix(1.03,.94,climate.x*.5),.665,winter)*select(1.,.45,snow);
 let len=(.046+.064*r.x)*lengthScale*(.65+.44*tuft+.37*fract(root.w*42.17));
 let lean=(.18+r.w*.641);
 let width=(.00122+.00179*r.z)*(1.-t*t*.982)*(1.+.72*smoothstep(4.,12.,d));
 let breeze=air(root.xyz,weather);
 let wave=sin(weather.x*5.1-root.x*2.66-root.z*.92+.85*r.z);
 let wind=vec2f(.23,.13)*len*(.19+.81*tuft+compress*.75)
    +len*weather.w*(breeze.xz*(.386+.16*tuft)+dir*wave*.044*weather.y);
 let twist=(r.x-.5)*2.2*t;
 let perp=vec2f(-sin(a+twist),cos(a+twist));
 let lateral=dir*(.035*r.z+t*(.28+.72*t)*lean*len)+perp*width*v.y+t*t*wind;
 let lift=t*len*(1.-t*t*(.44*lean+.063*weather.w*dot(breeze,breeze)));
 return root.xyz+vec3f(lateral.x,lift,lateral.y)*scale-vec3f(0.,.005,0.);
}
