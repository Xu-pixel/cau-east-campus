// Generate the private comparison outside the public Vite build. Only the
// 22 numbered stills and the specified frame of each clip are copied here.
import {copyFileSync,mkdirSync,existsSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {photoViews} from '../grade/photoViews.mjs';
import notes from '../docs/field-review.json';

const [stills,videos,captures='artifacts/checks/field',out='artifacts/field-review']=process.argv.slice(2);
if(!stills||!videos)throw Error('用法 bun run review:field 照片目录 视频目录 [渲染目录] [输出目录]');
const dst=resolve(out);
mkdirSync(dst,{recursive:true});
const shots=[];
for(const view of photoViews){
 const {number:n,clip,time,aspect}=view,matched=join(captures,n+'.jpg');
 const src=clip?join(videos,'video_20261215_'+clip+'.mp4'):join(stills,n+'.jpg');
 const ref=join(dst,'ref-'+n+'.jpg');
 if(!existsSync(src)||!existsSync(matched))throw Error('缺少第 '+n+' 组素材 '+src+' / '+matched);
 if(clip){
  // Seek with accurate decode. FFmpeg applies the phone rotation matrix
  // before extracting portrait frames. No crop, overlays or colour edits.
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-ss',String(time),'-i',src,'-frames:v','1','-q:v','1','-y',ref])
 }else copyFileSync(src,ref);
 for(const path of [ref,matched]){
  const {width,height}=await new Bun.Image(path).metadata();
  if(Math.abs(width-aspect*height)>1)throw Error('画幅不匹配 '+path)
 }
 if(notes[n]?.length!==3)throw Error('缺少第 '+n+' 组核对记录');
 copyFileSync(matched,join(dst,'render-'+n+'.jpg'));
 shots.push({...view,notes:notes[n]})
}
const template=readFileSync(new URL('./field-review.template.html',import.meta.url),'utf8');
const html=template.replace('__DATA__',()=>JSON.stringify(shots).replaceAll('<','\\u003c'));
await Bun.write(join(dst,'index.html'),html);
console.log(shots.length,'组实拍与渲染已写入',dst);
