import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args],{windowsHide:true});
const folder='seasons-check/autumn/';
const files=['north','avenue','library','planting'].map(key=>['old','new'].map(version=>{
 const f=folder+key+'-'+version;
 // The wall comparison is lossless. Keep DCT blocking away from subtle shadows.
 if(key==='north')return 'data:image/png;base64,'+readFileSync(f+'.png').toString('base64');
 run('-threads','1','-i',f+'.png','-frames:v','1','-pix_fmt','yuvj444p','-q:v','2',f+'.jpg');
 return 'data:image/jpeg;base64,'+readFileSync(f+'.jpg').toString('base64')
}));
writeFileSync('金秋同机位对照.html',readFileSync('autumn-compare.html','utf8').replace('/*FILES*/[]',()=>JSON.stringify(files)));
