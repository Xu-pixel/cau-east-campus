fn pigment(p:vec3f,st:vec2f,leafN:vec4f,root:vec4f,axis:vec4f,eye:vec3f,sun:vec3f,key:vec3f,sky:vec3f,look:vec4f,climate:vec4f,m1:mat4x4f,m2:mat4x4f,a:texture_2d<f32>,b:texture_2d<f32>,shadowSampler:sampler,age:f32,soil:vec3f)->vec4f{
 let edge=soil.x;
 let bush=axis.w>=1.;
 let ray=eye-p;
 let d=length(ray);
 let v=normalize(ray);
 let n0=normalize(leafN.xyz);
 let up=normalize(axis.xyz);
 let n=normalize(n0*select(-1.,1.,dot(n0,v)>0.)+up*select(1.48,.35,bush));
 let mask=cineShadow(p,up,sun,a,b,m1,m2,shadowSampler);
 let choice=fract(vec3f(231.458,83.24,371.561)*root.w+vec3f(.143,.173,.197)*fract(axis.w)+.177*leafN.w);
 let cluster=.5+.25*sin(root.z*3.9+root.x*1.53)+.25*sin(root.x*4.36-root.z*1.92);
 let tint=clamp(.38*cluster+.42*choice.x+.2*choice.y,0.,1.);
 let sunRay=max(0.,dot(sun,n));
 let trans=pow(max(.0,dot(-v,sun)),3.);
 let wet=climate.y==2.;
 let late=climate.x==2.;
 let spring=climate.x==0.;
 let winter=climate.x>=3.;
 let snow=climate.y==3.;
 var albedo=vec3f(.0);
 let t=st.y;
 if(bush){
   albedo=mix(vec3f(.015,.043,.011),vec3f(.112,.186,.049),tint);
   if(spring){albedo*=vec3f(1.27,1.165,.81);}
   if(late){albedo*=vec3f(1.35,.942,.717);}
   if(winter){albedo=mix(albedo*vec3f(.669,.332,.237),vec3f(.156,.078,.028),.42+choice.x*.53);}
   let x=abs(st.x-.5)*2.;
   let vein=t*7.65-.25*x-.67*x*x+leafN.w;
   let branch=(1.-smoothstep(.0,.085,abs(fract(vein)-.5)))*(1.-x)*(1.-smoothstep(1.5,4.,d));
   let spine=1.-smoothstep(.0,.049,x);
   albedo*=.635+.42*t+.33*spine+.105*branch+.078*st.x+.15*leafN.w;
 }else{
   albedo=mix(vec3f(.019,.055,.012),vec3f(.147,.239,.058),tint);
   if(spring){albedo*=vec3f(1.183,1.23,.91);}
   if(late){albedo=mix(albedo,vec3f(.28,.191,.068),.27+.58*choice.y);}
   if(winter){albedo=mix(vec3f(.093,.062,.024),vec3f(.398,.281,.131),tint);}
   let thatch=smoothstep(.91,.999,choice.z+.114*(.43-cluster));
   albedo=mix(albedo,vec3f(.321,.243,.098),thatch*.75);
   albedo*=mix(.265,1.266,smoothstep(-.02,1.,t));
 }
 let dry=.5+.275*sin(root.x*6.7+root.z*2.9)+.225*cos(root.z*9.23-root.x*4.61);
 let stress=smoothstep(.26,.824,dry+.24*(choice.x-.5))*age;
 if(bush){
  albedo*=1.+age*(cluster-.5)*.33;
  albedo=mix(albedo,albedo*vec3f(1.58,.897,.729),stress*(.31+.43*choice.z));
 }else{
  let tips=stress*(.11+.73*edge)*smoothstep(.21,.94,t);
  albedo=mix(albedo,vec3f(.275,.198,.086),clamp(tips*.666,0.,.72));
  albedo*=1.+age*(.327*(cluster-.5)-.139*edge);
 }
 if(snow){albedo=mix(albedo,vec3f(.73,.807,.92),smoothstep(.25,1.1,up.y+.4*choice.x));}
 if(wet){albedo*=.71;}
 let scatter=select(.66,.37,bush);
 let wrap=.48*sunRay+.34*max(.0,dot(up,sun))+.104;
 let direct=key*mask*(vec3f(wrap)+vec3f(1.23,1.05,.62)*scatter*trans*(.56+.44*t));
 let diffuse=((.77+.25*max(.0,n.y))*sky+vec3f(.072,.061,.042)*key)*mix(.54,1.,soil.y);
 let nh=max(.0,dot(n,normalize(sun+v)));
 let shine=pow(nh,select(27.,57.,wet))*select(.055,.166,wet)*select(1.,.37,!bush);
 var c=(diffuse+direct)*albedo*(.785+.53*choice.z)+key*mask*shine;
 c+=albedo*vec3f(1.,.649,.328)*(.055+soil.z*1.96)*look.w;
 return vec4f(c,d);
}
