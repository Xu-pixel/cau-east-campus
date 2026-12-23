// Only the unframed safety glass blends. The handrails, bolts and the
// sill remain opaque. The HDR targets carry eye distance in alpha, so
// both renderers must preserve the distance of the courtyard behind it.
export function galleryGlass(T,material){
 Object.assign(material,{
  transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
  toneMapped:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,
  blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquationAlpha:T.AddEquation
 });
 return material
}
