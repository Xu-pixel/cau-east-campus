import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const exe=existsSync('./esbuild.exe')?'./esbuild.exe':process.platform==='win32'
 ?'../node_modules/@esbuild/win32-'+process.arch+'/esbuild.exe':'../node_modules/.bin/esbuild';
execFileSync(exe,['app.mjs','--bundle','--target=es2022','--format=iife','--outfile=app.bundle.js','--loader:.hdr=binary','--loader:.jpg=binary','--loader:.wgsl=text','--keep-names','--minify','--legal-comments=inline'],{stdio:'inherit',windowsHide:true});
const js=read('app.bundle.js','utf8').replace(/<\/script/gi,'<\\/script');
const html=read('index.html','utf8').replace('<script type="module" src="./app.mjs"></script>',()=>'<script>/*\n'+read('../grade/vendor/THREE-LICENSE.txt','utf8')+'\n*/\n'+js+'</script>');
if(!html.includes('WebGPU')||html.length<2000000)throw Error('missing bundle');
write('cinema.html',html);
write('东校区漫游·攀岩墙.html',html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="climb">').replace('<title>东校区 · 四季光影','<title>公三攀岩墙 · 四季光影'));
write('东校区漫游·金秋.html',html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="autumn">').replace('<title>东校区 · 四季光影','<title>东校区 · 金秋清晨'));
write('东校区漫游·光影优化.html',html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="light">').replace('<title>东校区 · 四季光影','<title>东校区 · 晨昏光影'));
write('东校区漫游·风与雪.html',html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="wind">').replace('<title>东校区 · 四季光影','<title>东校区 · 风与雪'));
write('东校区漫游·厚雪.html',html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="snow">').replace('<title>东校区 · 四季光影','<title>东校区 · 厚雪'));
console.log('offline',html.length);
