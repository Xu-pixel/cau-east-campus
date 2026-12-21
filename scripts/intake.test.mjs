import {test,expect} from 'bun:test';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {declarations,evidence,attachmentBytes} from './intake.mjs';
import {readManifest,sha256} from './asset-lib.mjs';
import {blobClient} from './blob.mjs';

const url='https://github.com/user-attachments/assets/12345678-1234-1234-1234-123456789abc';
const bytes=Buffer.from('intake fixture');
const row={file:'demo-v2.0.0.jpg',id:'asphalt',url,source:'fixture',license:'CC0',
 bytes:bytes.length,sha256:sha256(bytes),public:true};

test('Only GitHub attachments, once, with limits on redirects and size',async()=>{
 expect(evidence(url+' '+url)).toEqual([url]);
 expect(evidence(url,[url])).toEqual([]);
 expect(evidence('https://example.org')).toEqual([]);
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
  expect(read({id:'archive',public:false,file:'source.zip'})[0].a.public).toBe(false);
 }finally{rmSync(dir,{recursive:true,force:true})}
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
 const saved=await client.put('PR-2/'+row.file,row,bytes);
 expect(saved.created).toBe(false);
 expect(saved.bytes).toEqual(bytes);
});
