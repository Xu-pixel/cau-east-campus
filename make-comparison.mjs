// Package the eight same-camera PNG exports into a standalone comparison page.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const run=(...args)=>execFileSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args],{windowsHide:true});
const folder='seasons-check/proof/';
const files=['seat','road','lawn','garden'].map(key=>[0,100].map(setting=>{
 const f=folder+key+setting;
 run('-threads','1','-i',f+'.png','-frames:v','1','-pix_fmt','yuvj444p','-q:v','2',f+'.jpg');
 return readFileSync(f+'.jpg').toString('base64')
}));
writeFileSync('同机位对照.html',readFileSync('compare.html','utf8').replace('/*FILES*/[]',()=>JSON.stringify(files)));
