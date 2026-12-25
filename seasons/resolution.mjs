// One scene and history size per viewport and quality preset. The smaller
// reflection and bloom buffers keep their own fixed cost at high DPR.
const effectsBudget={eco:720_000,smooth:1_280_000,auto:1_920_000,fine:2_560_000};
const sceneBudget=5_250_000;

// Hardware budgets stay stable when the adaptive quality controller changes
// levels. Rebuilding sky and shadow maps on every slow frame would be costly.
const budgets={
 desktop:{id:'desktop',sky:1024,city:1024,atlas:[3072,832],shadow:2048,pixels:effectsBudget,scene:sceneBudget,queue:2},
 laptop:{id:'laptop',sky:512,city:512,atlas:[1536,416],shadow:1536,pixels:effectsBudget,scene:2_560_000,queue:2},
 mobile:{id:'mobile',sky:512,city:256,atlas:[1152,312],shadow:1024,
  pixels:{eco:480_000,smooth:850_000,auto:1_280_000,fine:1_920_000},scene:1_920_000,queue:1}
};
export function renderBudget({device,constrained}={}){
 return device==='mobile'?budgets.mobile:device==='laptop'||constrained?budgets.laptop:budgets.desktop
}

export function resolutionPlan(width,height,dpr,quality,maxDimension,budget=budgets.desktop){
 const w=Math.max(1,width),h=Math.max(1,height);
 const fit=pixels=>{
  const scale=Math.min(Math.max(1,dpr),Math.sqrt(pixels/(w*h)),maxDimension/Math.max(w,h));
  return {width:Math.max(4,Math.round(w*scale)),height:Math.max(4,Math.round(h*scale))}
 };
 const effects=fit(budget.pixels[quality]);
 const output=quality==='smooth'||quality==='eco'?effects:fit(budget.scene);
 return {output,effects}
}
