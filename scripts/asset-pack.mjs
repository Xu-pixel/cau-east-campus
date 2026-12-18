// Release ZIPs contain only the pinned build inputs. Never extract an archive
// into the checkout or use archive-controlled paths for cache writes.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, linkSync, rmSync, lstatSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {cache, cacheFile, root, readManifest, verify, writeAtomic, sha256} from './asset-lib.mjs';

const {assets,bundleVersion}=readManifest();
const file='cau-east-assets-v'+bundleVersion+'.zip';
const entries=assets.map(a=>'v'+a.version+'/'+a.file);
const tar=process.platform==='win32'||process.platform==='darwin';
const [mode,input]=process.argv.slice(2);
const options={windowsHide:true,stdio:['ignore','pipe','pipe']};

function checkedArchive(path){
  const list=execFileSync(tar?'tar':'unzip',[tar?'-tf':'-Z1',path],options)
    .toString('utf8').trimEnd().split(/\r?\n/);
  if(list.length!==entries.length||entries.some(e=>!list.includes(e)))
    throw Error('素材包目录与清单不符，请检查版本或多余条目');
  return assets.map((a,i)=>{
    const args=tar?['-xOf',path,entries[i]]:['-p',path,entries[i]];
    const bytes=execFileSync(tar?'tar':'unzip',args,{...options,maxBuffer:a.bytes+1});
    return verify(a,bytes);
  });
}

if(mode==='pack'){
  const dest=join(resolve(input||join(root,'../outputs')),file);
  for(const a of assets){
    const src=cacheFile(a);
    if(!lstatSync(src).isFile())throw Error('缓存不是常规文件 '+a.file);
    verify(a,readFileSync(src));
  }
  if(!existsSync(dest)){
    mkdirSync(dirname(dest),{recursive:true});
    const tmp=dest+'.'+randomUUID()+'.zip';
    try{
      if(tar)execFileSync('tar',['-acf',tmp,...entries],{...options,cwd:cache});
      else execFileSync('zip',['-q',tmp,...entries],{...options,cwd:cache});
      checkedArchive(tmp);
      linkSync(tmp,dest); // Publish without replacing a previous snapshot.
    }finally{rmSync(tmp,{force:true})}
  }else checkedArchive(dest);
  console.log('assets-v'+bundleVersion,dest,sha256(readFileSync(dest)));
}else if(mode==='import'&&input){
  const parts=checkedArchive(resolve(input));
  for(const a of assets){
    const path=cacheFile(a);
    if(existsSync(path))verify(a,readFileSync(path));
  }
  for(const [i,a] of assets.entries()){
    const path=cacheFile(a);
    if(!existsSync(path))writeAtomic(path,parts[i]);
  }
  console.log('已核对并导入 v'+bundleVersion,parts.length+' 份素材',cache);
}else throw Error('使用 npm run assets:pack 或 npm run assets:import -- '+file);
