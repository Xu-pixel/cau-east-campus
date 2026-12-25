// The two entry points share one set of controls, so the active renderer,
// automatic tier and density can never drift between the camera and HUD.
export function bindQualityShortcut({cameraMenu,releaseForPanel}){
 const $=id=>document.getElementById(id);
 const button=$('qualityToggle'),panel=$('cameraBox'),advanced=$('advanced');
 const quality=$('quality'),summary=$('qualitySummary');
 const close=panel.querySelector('[data-close="camera"]');
 let previousOpen;
 function sync(){
  const quick=!panel.hidden&&panel.classList.contains('quickQuality');
  button.setAttribute('aria-expanded',String(quick));
  const title=quick?'画质设置':'相机与场景';
  $('cameraTitle').textContent=title;
  panel.setAttribute('aria-label',title);
  close.setAttribute('aria-label',quick?'关闭画质设置':'关闭相机设置');
  if(quick)$('quickQualitySummary').textContent=summary.textContent;
  else if(previousOpen!==undefined){
   advanced.open=previousOpen;
   previousOpen=undefined
  }
 }
 const observer=new MutationObserver(sync);
 observer.observe(panel,{attributes:true,attributeFilter:['hidden','class']});
 observer.observe(summary,{childList:true});
 button.onclick=()=>{
  if(panel.classList.contains('quickQuality')){cameraMenu(false);return}
  releaseForPanel();
  previousOpen=advanced.open;
  cameraMenu(true);
  panel.classList.add('quickQuality');
  advanced.open=true;
  panel.scrollTop=0;
  quality.focus({preventScroll:true})
 };
 // Reset only graphics here. The camera's original defaults also reset the
 // lens and exposure, which should not change from this shortcut.
 $('qualityDefaults').onclick=()=>{
  quality.value=$('groundDensity').value='auto';
  quality.dispatchEvent(new Event('change',{bubbles:true}))
 }
}
