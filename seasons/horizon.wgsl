// Low morning sun is screened by off-site roofs east of the track. The
// occupied horizon is inferred from the filmed shadow line. Test the light
// ray against this profile in site coordinates, independent of the eye.
fn surveyHorizon(p:vec3f,sun:vec3f)->f32{
 if(sun.x<=.05||sun.y>.42||p.x>246.||p.y>42.){return 1.;}
 let t=(246.-p.x)/sun.x;
 let z=p.z+t*sun.z;
 let roof=33.2+2.3*sin(z*.076)+.41*sin(z*.768);
 let side=smoothstep(156.,167.,z)*(1.-smoothstep(351.,360.,z));
 let edge=smoothstep(-1.6,1.6,roof-p.y-t*sun.y);
 return 1.-.982*edge*side*smoothstep(.01,.12,sun.y);
}
