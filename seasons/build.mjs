import {entries,entryHtml} from './entries.mjs';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {join} from 'node:path';
import {build} from 'esbuild';

const dir=import.meta.dirname;
const {outputFiles:[bundle]}=await build({
  absWorkingDir:dir,stdin:{contents:"import {boot} from './app.mjs';boot()",resolveDir:dir},bundle:true,write:false,target:'es2022',format:'iife',
  loader:{'.hdr':'binary','.jpg':'binary','.wgsl':'text'},
  keepNames:true,minify:true,legalComments:'inline'
});
const js=bundle.text.replace(/<\/script/gi,'<\\/script');
const license=read(join(dir,'../grade/vendor/THREE-LICENSE.txt'),'utf8');
const html=read(join(dir,'index.html'),'utf8').replace('<script type="module" src="./main.ts"></script>',()=>'<script>/*\n'+license+'\n*/\n'+js+'</script>');
if(!html.includes('WebGPU')||html.length<2000000)throw Error('missing bundle');
write(join(dir,'cinema.html'),html);
for(const [name,start] of entries){
  write(join(dir,`东校区漫游·${name}.html`),entryHtml(html,start));
}
console.log('offline',html.length);
