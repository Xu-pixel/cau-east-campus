fn bakeSky(uv:vec2f,solar:vec3f,m:f32,day:texture_2d<f32>,dusk:texture_2d<f32>,hdr:sampler,field:texture_2d<f32>,repeatS:sampler,winterClear:f32)->vec4f{
// One equiangular HDR lookup is baked per light edit. U wraps around the
// solar azimuth, V spans -0.12 to 1.58 radians. Keep mip levels for glass.
// No frame-time noise, colour banding or direction-dependent cloud warping.
 if(m==2.){return vec4f(.74,.762,.778,1.);}
 let h=solar.x;
 let grey=solar.y;
 let az=(uv.x-.5)*6.2831853;
 let el=clamp(uv.y*1.7-.12,0.,1.570796);
 let up=sin(el);
 let radiusXZ=cos(el);
 let along=cos(az);
 let xy=vec2f(along,sin(az))*radiusXZ;
 let mu=clamp(xy.x*sqrt(max(.0,1.-h*h))+up*h,-1.,1.);
 let ahead=max(.0,mu);
 let glow=pow(ahead,5.);
 let west=.53+.47*xy.x;
 // Keep the clouds in world space when the time slider moves the sun.
 let polar=az+solar.z-3.141593;
 let skyXY=vec2f(cos(polar),sin(polar))*radiusXZ;
 let gold=(1.-smoothstep(.105,.475,h));
 let blueHour=1.-smoothstep(-.138,.046,h);
 let night=1.-smoothstep(-.245,-.078,h);
 let evening=1.-smoothstep(.012,.205,h);

 // Work with the broad luminance and chromaticity of the measured skies.
 // Suppress the photographed sun before adding the luminary at its true angle.
 let lat=el+.17*radiusXZ*sin(2.*el);
 let photoUV=vec2f(.595+polar/6.283185,.5-lat/3.141593);
 let dayRGB=min(vec3f(2.7),textureSampleLevel(day,hdr,photoUV,.0).rgb);
 let sunsetRGB=min(vec3f(26.),textureSampleLevel(dusk,hdr,vec2f(.60+az/6.283185,.5-el/3.141593),.0).rgb);
 let cloud=smoothstep(.38,.86,dayRGB.r/max(.01,dayRGB.b));
 let bright=clamp((dayRGB.g-.18)*.98,.0,1.);
 let cloudShape=cloud*(.46+.54*bright);
 let warmEdge=clamp(log2(1.+sunsetRGB.r)*.235,.0,1.);

 // Thin, distant high clouds are stretched along a horizontal wind axis.
 // Mapping onto a plane closes the seam both at the pole and behind the sun.
 let p=skyXY/(.095+up);
 let a=vec2f(.78*p.y+.62*p.x,.78*p.x-.62*p.y);
 let low=textureSampleLevel(field,repeatS,a*.083+.38,4.).r-.5;
 let q=a*vec2f(.173,.31)+vec2f(.055,.084)*low+.235;
 let band=textureSampleLevel(field,repeatS,q,1.).r-.5;
 let cap=textureSampleLevel(field,repeatS,q*vec2f(2.14,2.61)+.245,1.).r-.5;
 let fine=textureSampleLevel(field,repeatS,q*vec2f(5.32,6.41)+.13,1.5).r-.5;
 let cirrus=smoothstep(-.102,.34,.40*low+.71*band+.43*cap+.226*fine)*smoothstep(.017,.108,up);
 let pattern=clamp(cloudShape*.856+cirrus*(1.-cloudShape*.61)*.766,0.,1.);
 let cover=pattern*mix(.62,1.,smoothstep(.018,.195,up));
 let haze=exp(-up*4.9);
 let noon=mix(vec3f(.065,.202,.519),vec3f(.789,.962,1.22),haze);
 let realBlue=mix(noon,min(vec3f(.63,.86,1.12),dayRGB*vec3f(1.12,1.43,1.67)),.46*(1.-cloud));
 let puff=mix(vec3f(.42,.582,.768),vec3f(2.36,2.58,2.87),bright);
 var daylight=mix(realBlue,puff,clamp(cloud*.94+cirrus*.185,.0,1.));
 daylight+=vec3f(.31,.33,.37)*glow;

 // At low angles the directly illuminated bases remain warm after the
 // ambient dome has turned blue. The antisolar horizon retains a rose belt.
 let zenith=mix(vec3f(.056,.159,.387),vec3f(.034,.063,.154),evening);
 let waist=mix(vec3f(.394,.413,.68),vec3f(.282,.134,.366),evening);
 let skyline=mix(vec3f(.94,.429,.375),vec3f(2.76,.807,.125),west);
 let belt=exp(-up*8.1);
 var sunset=mix(zenith,waist,exp(-up*3.73));
 sunset=mix(sunset,skyline,belt*(.71+.287*west));
 sunset+=glow*vec3f(.742,.244,.087)*exp(-up*6.);
 sunset*=mix(vec3f(1.),vec3f(.232,.368,.626),blueHour);
 let rose=mix(vec3f(2.21,.724,.291),vec3f(1.59,.152,.286),evening);
 let lit=mix(rose,vec3f(3.1,1.64,.303),belt*west);
 let under=mix(vec3f(.127,.109,.216),vec3f(.383,.259,.338),haze);
 let edge=clamp(.11+.65*bright+.31*cirrus+.34*warmEdge-.207*cloud+.193*cap,.0,1.);
 let fire=edge*exp(-up*1.68)*(.46+.694*west)*(1.-.86*blueHour);
 let lining=mix(under,lit,clamp(fire*1.24,.0,1.));
 sunset=mix(sunset,lining,clamp(1.34*cover,.0,.93));
 sunset+=(.145+.43*warmEdge)*glow*vec3f(.88,.244,.056)*haze;
 var color=mix(daylight,sunset,gold);
 // Pale, dry December sky. Hold the warm belt close to the solar horizon.
 // The dry sky darkens towards the zenith, most strongly away from the
 // low sun. Bright haze only fills the lower few degrees of the skyline.
 let away=1.-smoothstep(-.1,.76,mu);
 let zen=mix(vec3f(.074,.243,.621),vec3f(.036,.151,.487),away);
 let clearSky=mix(zen,vec3f(.916,1.194,1.61),exp(-up*(3.89+2.56*away)));
 let amberSky=vec3f(2.76,1.52,.43)*glow*gold+vec3f(.117,.182,.268)*smoothstep(.23,.92,mu);
 let streak=smoothstep(.33,.82,cirrus)*(.036+.088*(1.-up));
 color=mix(color,clearSky+amberSky+streak,.967*winterClear*smoothstep(.018,.18,h));
 let cloudBank=vec3f(.764,.868,.997)*(.384+.713*bright+.65*haze+.39*cirrus);
 color=mix(color,cloudBank*(1.-.65*blueHour),grey);
 color+=winterClear*vec3f(1.55,.977,.239)*pow(ahead,3.)*gold*exp(-up*5.)*(1.-blueHour);
 // Circumsolar scattering, independent of texture resolution. A warm disc
 // disappears below the horizon while the sky's afterglow persists.
 let theta2=max(.0,2.-2.*mu);
 let intensity=(1.-grey)*smoothstep(-.012,.015,h)*(1.-cover*.68);
 let aureole=.012/(.0019+theta2)+.121*exp(-theta2*12.);
 let disk=1.-smoothstep(.000028,.000063,theta2);
 let beam=mix(vec3f(1.,.926,.783),vec3f(1.,.519,.141),gold);
 color+=intensity*beam*(aureole+disk*21.);
 let city=mix(vec3f(.069,.087,.168),vec3f(.154,.116,.153),.59*west)*exp(-up*5.2);
 let moon=vec3f(.006,.016,.049)+city+vec3f(.019,.022,.032)*pattern;
 // In dry winter air the low urban sky takes a neutral grey tone.
 let urbanWinter=vec3f(.012,.013,.014)+vec3f(.061,.055,.04)*exp(-up*3.7)+vec3f(.009,.012,.015)*pattern;
 color=mix(color,mix(moon,urbanWinter,winterClear),night);
 return vec4f(min(vec3f(25.),color),1.);
}
