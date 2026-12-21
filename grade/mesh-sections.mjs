// CAU1 stores a UTF-8 table followed by tightly packed binary sections.
export function meshSections(bytes){
 const text=new TextDecoder('utf-8',{fatal:true});
 if(bytes.length<8||text.decode(bytes.subarray(0,4))!=='CAU1')throw Error('无效的 CAU1 文件头');
 const end=8+new DataView(bytes.buffer,bytes.byteOffset).getUint32(4,true);
 if(end>bytes.length)throw Error('无效的 CAU1 文件头');
 const table=JSON.parse(text.decode(bytes.subarray(8,end)));
 const data=Object.create(null);
 let pos=end;
 for(const [name,size] of table){
  if(!name||typeof name!=='string'||name==='__proto__'||Object.hasOwn(data,name)||
     !Number.isSafeInteger(size)||size<=0||pos+size>bytes.length)throw Error('无效的几何分段');
  data[name]=bytes.subarray(pos,pos+size);
  pos+=size
 }
 if(pos!==bytes.length||!table.length)throw Error('几何分段长度不符');
 return data
}
