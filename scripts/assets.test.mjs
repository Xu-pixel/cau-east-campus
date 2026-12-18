import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildInput,download,readManifest,sections,sha256,validateManifest,verify} from './asset-lib.mjs';

test('manifest includes exactly one pin per build input',()=>{
  const m=readManifest();
  assert.throws(()=>validateManifest({...m, assets:m.assets.slice(1)}));
  assert.throws(()=>validateManifest({...m, assets:[...m.assets,m.assets[0]]}));
  for(const patch of [{file:'../bad-v1.0.0.jpg'},{version:'99.0.0'},{sha256:'?'},{bytes:-1}]){
    const bad=structuredClone(m);
    Object.assign(bad.assets[0],patch);
    assert.throws(()=>validateManifest(bad));
  }
});

test('media requests go only to Drive, enforce auth, and verify contents',async()=>{
  const data=Buffer.from('fixture');
  const a={...readManifest().assets[0],bytes:data.length,sha256:sha256(data)};
  const mock=async(url,opts)=>{
    assert.equal(new URL(url).origin,'https://www.googleapis.com');
    assert.equal(new URL(url).hash,'#'+a.file);
    assert.equal(new URL(url).search,'?alt=media');
    assert.equal(opts.headers.Authorization,'Bearer test-only');
    assert.equal(opts.redirect,'error');
    return new Response(data);
  };
  assert.deepEqual(await download(a,'test-only',mock),data);
  await assert.rejects(download(a,'',mock),/GOOGLE_DRIVE_ACCESS_TOKEN/);
  await assert.rejects(download(a,'test-only',async()=>new Response('',{status:403})),/403/);
  await assert.rejects(download(a,'test-only',async()=>new Response('<html>login</html>')),/SHA-256/);
  assert.throws(()=>verify(a,Buffer.from('fixturE')),/SHA-256/);
  let calls=0;
  for(const patch of [{url:'https://example.invalid/'},{view:'https://drive.google.com.example.invalid/file/d/x/view'}])
    await assert.rejects(download({...a,...patch},'test-only',async()=>{calls++}));
  assert.equal(calls,0);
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
