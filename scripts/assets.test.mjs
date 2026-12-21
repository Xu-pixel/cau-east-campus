import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {unpackScans,ensureAsset,buildInput,candidate,download,readManifest,sections,sha256,validateManifest,verify} from './asset-lib.mjs';

test('manifest includes exactly one pin per build input',()=>{
  const m=readManifest();
  assert.throws(()=>validateManifest({...m,schema:1}));
  assert.throws(()=>validateManifest({...m, assets:m.assets.slice(1)}));
  assert.throws(()=>validateManifest({...m, assets:[...m.assets,m.assets[0]]}));
  for(const patch of [{file:'../bad-v1.0.0.jpg'},{version:'99.0.0'},{sha256:'?'},{bytes:-1},{url:'https://example.invalid/a'}]){
    const bad=structuredClone(m);
    Object.assign(bad.assets[0],patch);
    assert.throws(()=>validateManifest(bad));
  }
});

test('reject malformed material packs and unpinned Blob paths',()=>{
 assert.throws(()=>unpackScans(Buffer.alloc(64)))
 const pins=readManifest();
 pins.assets[0].blobPath='PR-2/file.bin';
 assert.throws(()=>validateManifest(pins));
});

const data = Buffer.from('fixture');
const asset = {...readManifest().assets[0],bytes:data.length,sha256:sha256(data)};

test('anonymous asset downloads check the pinned origin, HTTP status and hash',async()=>{
  const mock=async(url,opts)=>{
    assert.equal(url,'https://1cd8vgvgj7zn4exp.public.blob.vercel-storage.com/runtime/v'+asset.version+'/'+asset.file);
    assert.equal(opts.headers,undefined);
    assert.equal(opts.redirect,'follow');
    return new Response(data);
  };
  assert.deepEqual(await download(asset,mock),data);
  await assert.rejects(download(asset,async()=>new Response('',{status:403})),/403/);
  await assert.rejects(download(asset,async()=>new Response('<html>login</html>')),/SHA-256/);
  assert.throws(()=>verify(asset,Buffer.from('fixturE')),/SHA-256/);
  await assert.rejects(download({...asset,url:'https://example.invalid/'},mock),/下载地址/);
});

test('cache hits stay offline, corrupt files are repaired only after verification',async ()=>{
  const dir=mkdtempSync(join(tmpdir(),'cau-asset-'));
  try {
    const path=join(dir,asset.file);
    let calls=0;
    const request=async()=>{calls++;return new Response(data)};
    await assert.rejects(ensureAsset(asset,{path,request,offline:true}),/未找到/);
    assert.equal(calls,0);
    await ensureAsset(asset,{path,request});
    await ensureAsset(asset,{path,request});
    assert.equal(calls,1);
    writeFileSync(path,'fixturE');
    await assert.rejects(ensureAsset(asset,{path,request,offline:true}),/SHA-256/);
    await assert.rejects(ensureAsset(asset,{path,request:async()=>new Response('wrong')}),/SHA-256/);
    assert.equal(readFileSync(path,'utf8'),'fixturE');
    await ensureAsset(asset,{path,request});
    assert.equal(calls,2);
    assert.deepEqual(readFileSync(path),data);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});

test('geometry payloads reject truncated, duplicate, and extra sections',()=>{
  function make(pairs, data) {
    const header=Buffer.from(JSON.stringify(pairs));
    const lead=Buffer.alloc(8);
    lead.write('CAU1');
    lead.writeUInt32LE(header.length,4);
    return Buffer.concat([lead,header,Buffer.from(data)]);
  }
  const a=make([['xy',2],['triangles',3]],'12345');
  assert.equal(Buffer.from(sections(a).xy,'base64').toString(),'12');
  assert.throws(()=>sections(a.subarray(0,a.length-1)));
  assert.throws(()=>sections(make([['x',2],['x',1]],'123')));
  assert.throws(()=>sections(make([['x',2]],'123')));
  const road=readManifest().assets.find(a=>a.id==='roadMesh');
  assert.throws(()=>buildInput(road,a),/路网/);
});

test('candidate metadata is portable, versioned and independent of Blob',()=>{
  const old={id:'grassColor',version:'1.0.0',file:'grass-v1.0.0.jpg'};
  const bytes=Buffer.from('fixture');
  const file='green-v1.1.0.jpg';
  assert.deepEqual(candidate(old,file,bytes),{id:old.id,version:'1.1.0',file,bytes:7,sha256:sha256(bytes)});
  for (const name of ['grass-v1.0.0.jpg','grass-v0.8.0.jpg','grass-v2.0.0.hdr','../grass-v2.0.0.jpg'])
    assert.throws(()=>candidate(old,name,bytes));
  assert.throws(()=>candidate(old,file,Buffer.alloc(0)));
});

test('the public build uses only pinned inputs and allowed derived files',async()=>{
 const {runtimeURLs,streamPath,lights,runtimeBank}=await import('./runtime-files.mjs');
 const pins=readManifest();
 const index=JSON.parse(readFileSync('assets/runtime.json','utf8'));
 const {textures}=runtimeBank(index);
 const urls=runtimeURLs(pins,index);
 assert(lights.length>=156);
 for(const name of [...lights,...textures,'starter.bin']){
  assert.match(urls[name],/^https:\/\/1cd8vgvgj7zn4exp\.public\.blob\.vercel-storage\.com\/(stream|runtime)\//)
 }
 assert.throws(()=>streamPath('ref/01.jpg',asset.sha256));
 assert.throws(()=>streamPath('irradiance.bin',asset.sha256));
 const changed=structuredClone(index);
 changed.inputs.roadMesh='0'.repeat(64);
 assert.throws(()=>runtimeURLs(pins,changed));
 delete index.files['starter.bin'];
 assert.throws(()=>runtimeURLs(pins,index))
});

test('the verified atlas set switches both previews and every decoder slot together',async()=>{
 const {runtimeURLs,runtimeBank}=await import('./runtime-files.mjs');
 const {readAtlasPins,atlasInputs,surfaceFiles,barkFiles}=await import('./atlas-files.mjs');
 const index=JSON.parse(readFileSync('assets/runtime.json','utf8'));
 const old=runtimeBank({});
 assert.equal(old.tatami,false);
 assert.deepEqual(old.bark,[]);
 index.tatami=readAtlasPins();
 const bank=runtimeBank(index);
 assert.deepEqual(bank.textures,[...surfaceFiles,...old.textures.slice(9)]);
 assert.equal(bank.textures.length,17);
 assert.deepEqual(bank.bark,barkFiles);
 delete index.files['bark-start.bin'];
 assert.throws(()=>runtimeURLs(readManifest(),index));
 index.files['bark-start.bin']='1'.repeat(64);
 const urls=runtimeURLs(readManifest(),index);
 for(const a of bank.inputs)assert.equal(urls[a.file],a.url);
 const wrong=structuredClone(index.tatami);
 wrong.files['ref/example.jpg']=wrong.files[barkFiles[0]];
 delete wrong.files[barkFiles[0]];
 assert.throws(()=>atlasInputs(wrong));
 assert.throws(()=>atlasInputs({...index.tatami,version:'../ref'}))
});
