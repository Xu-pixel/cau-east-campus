import {test,expect} from 'bun:test';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {declarations,evidence,attachmentBytes} from './intake.mjs';
import {readManifest,sha256} from './asset-lib.mjs';
import {driveClient} from './drive.mjs';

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

test('Drive archives once, verifies every replay and refuses conflicting versions',async()=>{
 await expect(driveClient('')).rejects.toThrow('CAU_DRIVE_OAUTH');
 const folder={id:'dir',mimeType:'application/vnd.google-apps.folder'};
 const meta={id:'asset',name:row.file,parents:['dir'],size:String(bytes.length),sha256Checksum:row.sha256};
 let puts=0;
 const client=await driveClient(JSON.stringify({client_id:'fixture',client_secret:'fixture',refresh_token:'fixture'}),async(url,options)=>{
  const u=new URL(url);
  if(u.hostname==='oauth2.googleapis.com')return Response.json({access_token:'fixture'});
  expect(options.headers.Authorization).toBe('Bearer fixture');
  if(u.searchParams.has('q')){
   const file=u.searchParams.get('q').includes(row.file);
   return Response.json({files:file?(puts?[meta]:[]):[folder]})
  }
  if(options.method==='POST')return new Response(null,{headers:{location:'https://www.googleapis.com/upload/session'}});
  if(options.method==='PUT'){puts++;expect(options.body).toEqual(bytes);return Response.json(meta)}
  if(u.searchParams.has('alt'))return new Response(bytes);
  return Response.json(meta)
 });
 for(let i=0;i<2;i++)expect((await client.put('v2.0.0',row,bytes)).bytes).toEqual(bytes);
 meta.sha256Checksum='0'.repeat(64);
 await expect(client.put('v2.0.0',row,bytes)).rejects.toThrow('冲突');
 expect(puts).toBe(1);
});
