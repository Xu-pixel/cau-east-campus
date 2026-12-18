// Components in metres per unit compliance. A gust crosses the ground
// along a common direction. Different wavelengths travel at different speeds.
fn air(p:vec3f,wind:vec4f)->vec3f {
 let t=wind.x;
 let along=.872*p.x+.489*p.z;
 let across=.872*p.z-.489*p.x;
 let roll=sin(along*.477+across*.096-t*1.36+.26*p.y);
 let eddy=sin(across*.61-along*.83+t*2.36-.097*p.y);
 let envelope=.59+.24*sin(along*.163-t*.514)+.17*sin(across*.315-t*.826+roll*.27);
 let forward=(.37+.62*roll+.32*eddy)*envelope;
 let side=.31*sin(across*.84+along*.37-t*1.79)*(.37+envelope);
 return vec3f(.87*forward-.49*side,.107*eddy*envelope,.49*forward+.87*side)*wind.y*wind.w;
}
