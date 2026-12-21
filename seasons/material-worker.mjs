import {decodeBank} from './material-codec.mjs';

self.onmessage=async({data})=>{
 try{
  const bank=await decodeBank(data);
  const transfers=[bank.bytes.buffer,bank.luminance.buffer];
  if(bank.bark)transfers.push(bank.bark.buffer);
  self.postMessage(bank,transfers)
 }catch(error){self.postMessage({error:error.message})}
};
