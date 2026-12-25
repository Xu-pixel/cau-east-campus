// One scene and history size per viewport and quality preset. The smaller
// reflection and bloom buffers keep their own fixed cost at high DPR.
const effectsBudget={eco:720_000,smooth:1_280_000,auto:1_920_000,fine:2_560_000};
const sceneBudget=5_250_000;

export function resolutionPlan(width,height,dpr,quality,maxDimension){
 const w=Math.max(1,width),h=Math.max(1,height);
 const fit=pixels=>{
  const scale=Math.min(Math.max(1,dpr),Math.sqrt(pixels/(w*h)),maxDimension/Math.max(w,h));
  return {width:Math.max(4,Math.round(w*scale)),height:Math.max(4,Math.round(h*scale))}
 };
 const effects=fit(effectsBudget[quality]);
 const output=quality==='smooth'||quality==='eco'?effects:fit(sceneBudget);
 return {output,effects}
}
