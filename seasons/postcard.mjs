import {printCard,printRoute} from './cardPrint.mjs';
import {copyLink} from './shareLink.mjs';
import {printURL} from './viewLink.mjs';
import {tr} from './locale.mjs';
import {englishName} from './placeEnglish.mjs';

const link='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 14.5l5-5M8 10l-3.2 3.2a4.2 4.2 0 0 0 6 6L14 16m-4-8 3.2-3.2a4.2 4.2 0 0 1 6 6L16 14"/></svg>';
const markup=`
 <header><h2>校园明信片</h2><button aria-label="关闭明信片" data-close-card><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg></button></header>
 <div class="pc-view"><img alt="" id="pcImage" draggable="false"><p id="pcWait" role="status">正在冲印…</p></div>
 <div class="pc-bottom">
  <div class="pc-choices" role="group" aria-label="明信片样式">
   <button data-stock="paper" aria-pressed="true"><i></i>纸白</button><button data-stock="ink" aria-pressed="false"><i></i>松绿</button>
   <input id="pcNote" type="text" maxlength="18" aria-label="写一句话" placeholder="写一句话（选填）" autocomplete="off">
  </div>
  <div class="pc-actions">
   <button id="pcCopy" title="复制当前虚拟机位与时间">${link}<span aria-live="polite">复制机位</span></button>
   <button id="pcShare" hidden disabled>分享</button>
   <button id="pcSave" disabled><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/></svg>保存图片</button>
  </div>
  <p id="pcStatus" role="status"></p>
 </div>`;
const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('图片生成失败')),'image/png'));

export function openCard(source,frame){
 const map=!!frame.route,type=map?tr('步行路线图','Walking map'):tr('校园明信片','Campus postcard');
 const caption=tr(frame.label,map?englishName(frame.route.from)+' → '+englishName(frame.route.to):englishName(frame.label));
 const dialog=document.createElement('dialog');
 dialog.id='postOffice';
 dialog.setAttribute('aria-label',type);
 dialog.innerHTML=markup;
 document.body.append(dialog);
 const find=sel=>dialog.querySelector(sel);
 const img=find('#pcImage'),status=find('#pcStatus'),wait=find('#pcWait'),note=find('#pcNote');
 const copy=find('#pcCopy'),share=find('#pcShare'),save=find('#pcSave');
 const styles=dialog.querySelectorAll('[data-stock]');
 const url=printURL(frame.url);
 find('h2').textContent=type;
 if(map){
  find('[data-close-card]').setAttribute('aria-label','关闭路线图');
  find('.pc-choices').setAttribute('aria-label','路线图样式');
  find('#pcCopy span').textContent='复制路线';copy.title='复制起点和终点链接';
  wait.textContent='正在绘制路线…'
 }
 const local=url!==frame.url;
 const touch=matchMedia('(pointer:coarse)').matches;
 const advice=map?(local?'图片可离线查看。本机链接仅限本机打开，扫码前往正式站地图。':'保存到相册可离线查看，扫码可打开校园地图。'):
  local?'本机链接仅限本机打开，扫码可去正式站看附近地标。':
  touch?'可长按图片保存，或扫码回到这片校园。':'二维码和机位链接都能打开这处风景。';
 const photo=map?null:new Image(),raw=map?null:URL.createObjectURL(source);
 img.alt=caption+' · '+type;
 let version=0,timer,theme='paper',file,preview,composing=false;
 function stale(){
  clearTimeout(timer);version++;save.disabled=share.disabled=true
 }
 async function refresh(){
  stale();
  if(!dialog.open||photo&&!photo.naturalWidth)return;
  const id=version;
  let canvas;
  try{
   const input={...frame,url,theme,note:note.value.trim()};
   canvas=map?printRoute(input):printCard(photo,input);
   const blob=await png(canvas);
   if(!dialog.open||version!==id)return;
   const last=preview;
   preview=URL.createObjectURL(blob);img.src=preview;
   if(last)URL.revokeObjectURL(last);
   wait.hidden=true;
   file=new File([blob],frame.name,{type:'image/png'});
   share.hidden=!navigator.share||!navigator.canShare?.({files:[file]});
   share.disabled=save.disabled=false;
   status.textContent=advice
  }catch{
   if(dialog.open&&id===version){
    wait.hidden=false;wait.textContent='图片生成失败，请关闭后重试';
    status.textContent=map?'仍可复制这条步行路线。':'仍可复制机位，或用相机里的「保存画面」。'
   }
  }finally{
   if(canvas)canvas.width=canvas.height=0
  }
 }
 for(const b of styles)b.onclick=()=>{
  if(theme===b.dataset.stock)return;
  theme=b.dataset.stock;
  for(const other of styles)other.setAttribute('aria-pressed',String(other===b));
  refresh()
 };
 note.oncompositionstart=()=>{composing=true;stale()};
 note.oncompositionend=()=>{composing=false;refresh()};
 note.oninput=()=>{stale();if(!composing)timer=setTimeout(refresh,185)};
 copy.onclick=()=>copyLink(copy,frame.url);
 save.onclick=()=>{
  const a=document.createElement('a');
  // The browser may not start consuming the download until the dialog closes.
  a.href=URL.createObjectURL(file);a.download=file.name;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  status.textContent=touch?'如未保存，请长按图片选择「存储图像」。':'已请求下载 PNG 图片。'
 };
 share.onclick=async()=>{
  const details=tr({title:frame.label+' · 东校区漫游'},{
   title:'CAU East Campus · '+type,
   text:map?caption+' · '+frame.route.summary:caption
  });
  try{await navigator.share({files:[file],...details})}
  catch(error){if(error.name!=='AbortError')status.textContent='当前浏览器无法分享，可先保存图片。'}
 };
 find('[data-close-card]').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog&&document.querySelector('.manual-copy')===null){
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.x||e.clientY<box.y||e.clientX>box.right||e.clientY>box.bottom)dialog.close()
 }};
 dialog.onclose=()=>{
  stale();
  if(photo){photo.onload=photo.onerror=null;URL.revokeObjectURL(raw)}
  if(preview)URL.revokeObjectURL(preview);
  dialog.remove()
 };
 dialog.showModal();
 if(map){refresh();return dialog}
 photo.onload=refresh;
 photo.onerror=()=>{wait.textContent='无法读取这张画面，请稍后重试。'};
 photo.src=raw;
 return dialog
}
