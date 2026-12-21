import {test,expect} from 'bun:test';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {declarations,checkInput,attachmentBytes} from './intake.mjs';
import {readManifest,sha256} from './asset-lib.mjs';
import {blobClient} from './blob.mjs';

const url='https://github.com/user-attachments/assets/12345678-1234-1234-1234-123456789abc';
const bytes=Buffer.from('intake fixture');
const row={file:'demo-v2.0.0.jpg',id:'asphalt',url,source:'fixture',license:'CC0',
 bytes:bytes.length,sha256:sha256(bytes),public:true};

test('Attachment downloads limit origins, redirects and sizes',async()=>{
 await expect(attachmentBytes('https://example.org')).rejects.toThrow();
 await expect(attachmentBytes(url,100,async()=>Response.redirect('https://example.org'))).rejects.toThrow();
 await expect(attachmentBytes(url,2,async()=>new Response(bytes))).rejects.toThrow();
});

test('Publication requires an approved ID, increasing version and explicit licence',()=>{
 const dir=mkdtempSync(join(tmpdir(),'intake-'));
 try{
  const read=overrides=>{
   writeFileSync(join(dir,'asset.json'),JSON.stringify({...row,...overrides}));
   return declarations(readManifest(),dir);
  };
  expect(read({})[0].a).toEqual(row);
  for(const patch of [{public:false},{license:''},{id:'other'},{file:'demo-v0.0.1.jpg'},
   {file:'../demo.jpg'},{url:'https://example.org'},{bytes:105000000}])
   expect(()=>read(patch)).toThrow();
  for(const [id,file] of [['ref','gate.jpg'],['model','A01.glb'],['model','A01.zip'],['material','road.exr']]){
   expect(read({id,file,public:false})[0].a.public).toBe(false);
   expect(()=>read({id,file,public:true})).toThrow();
   expect(()=>read({id,file:'walk.MP4',public:false})).toThrow();
   expect(()=>read({id,file:'test.mov',public:false})).toThrow();
  }
  expect(()=>read({id:'archive',public:false,file:'source.zip'})).toThrow();
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('Reject videos masquerading as photos, textures or models, including inside a ZIP',async()=>{
 const input=(id,file,data)=>checkInput({id,file,public:false,bytes:data.length,sha256:sha256(data)},data);
 const video=Buffer.from('000000206674797069736f6d0000020069736f6d69736f32','hex');
 const json=Buffer.from('{"asset":{"version":"2.0"}} ');
 const glb=Buffer.alloc(20+json.length);
 glb.write('glTF');glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);
 glb.writeUInt32LE(json.length,12);glb.write('JSON',16);json.copy(glb,20);
 const zip=async files=>Buffer.from(await new Bun.Archive(files,{format:'zip'}).bytes());
 for(const [id,file] of [['ref','gate.jpg'],['material','wall.png'],['model','gate.glb']]){
  await expect(input(id,file,video)).rejects.toThrow()
 }
 await expect(input('model','A.zip',await zip({'A.glb':glb,'walk.mp4':video}))).rejects.toThrow();
 await expect(input('model','A.zip',await zip({'A.glb':video}))).rejects.toThrow();
 await expect(input('model','A.obj',glb)).rejects.toThrow();
 await expect(input('model','A.zip',await zip({'A.obj':glb}))).rejects.toThrow();
 await input('model','A.glb',glb);
 await input('model','A.zip',await zip({'A.glb':glb}));
 const jpg=Buffer.from(await new Bun.Image(Bun.file('docs/reference/east-campus-plan.png')).resize(8).jpeg().bytes());
 await input('ref','gate.jpg',jpg);
 await input('material','brick.jpg',jpg);
 await expect(input('ref','gate.png',jpg)).rejects.toThrow()
});

test('Private Blob verifies every read, including conflicting versions and replays',async()=>{
 expect(()=>blobClient('')).toThrow('BLOB_READ_WRITE_TOKEN');
 const file={...row,blobPath:'runtime/v2.0.0/'+row.file};
 let puts=0,body;
 const client=blobClient('fixture',{
  async get(pathname,options){
   expect(options).toEqual({token:'fixture',access:'private',useCache:false});
   if(!body)return null;
   return {statusCode:200,blob:{pathname,size:0},stream:new Response(body).body}
  },
  async put(path,data,options){
   expect(options.access).toBe('private');
   expect(options.allowOverwrite).toBe(false);
   expect(options.addRandomSuffix).toBe(false);
   expect(path).toBe(file.blobPath);
   puts++;body=data
  }
 });
 await expect(client.get(file)).rejects.toThrow('缺失');
 expect((await client.put(file.blobPath,file,bytes)).created).toBe(true);
 expect(await client.get(file)).toEqual(bytes);
 expect((await client.put(file.blobPath,file,bytes)).created).toBe(false);
 body=bytes.subarray(1);
 await expect(client.get(file)).rejects.toThrow('SHA-256');
 body=Buffer.alloc(bytes.length+1);
 await expect(client.get(file)).rejects.toThrow('超过登记长度');
 body=Buffer.alloc(bytes.length);
 await expect(client.put(file.blobPath,file,bytes)).rejects.toThrow('SHA-256');
 await expect(client.put('../'+file.file,file,bytes)).rejects.toThrow('路径');
 expect(puts).toBe(1);
});

test('A failed upload may only recover from a verified concurrent write',async()=>{
 let stored;
 const client=blobClient('fixture',{
  async get(pathname){
   return stored ? {statusCode:200,blob:{pathname,size:bytes.length},stream:new Response(stored).body} : null
  },
  async put(){stored=bytes;throw Error('already exists')}
 });
 await expect(client.put('PR-2/'+row.file,row,bytes)).rejects.toThrow('路径');
 const saved=await client.put('runtime/v2.0.0/'+row.file,row,bytes);
 expect(saved.created).toBe(false);
 expect(saved.bytes).toEqual(bytes);
});
