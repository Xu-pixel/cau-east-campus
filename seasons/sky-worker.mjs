import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

self.onmessage=({data})=>{
 try{
  // HDRLoader defaults to half-float; only send the pixel arrays back.
  const loader=new HDRLoader();
  const skies=data.map(bytes=>{
   const {width,height,data}=loader.parse(bytes.buffer);
   return {width,height,data}
  });
  self.postMessage(skies,skies.map(image=>image.data.buffer))
 }catch(error){self.postMessage({error:error.message})}
};
