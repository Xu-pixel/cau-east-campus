// Shared binary layout of the green channel in the road fissure texture.
// Every offset below addresses a byte of green, never a byte of red.
export const lampLayout=Object.freeze({
 grid:128,cell:8,bucket:5,header:16,stride:12,width:1024,minSide:8,maxSide:72,
 coord:128,vertical:1024,reach:15,version:2
});
const {grid,cell,bucket,header,stride,width,minSide,maxSide,coord,vertical,reach,version}=lampLayout;
export const meta=grid*grid*bucket,records=meta+header;

// Supply the very same layout to both shader languages. The grid wraps like
// a hash table. Two streets a period apart share candidate IDs only. Full
// world coordinates in each record reject contributions from the other one.
const constants={
 LAMP_MASK:grid-1,LAMP_GRID:grid,LAMP_BUCKET:bucket,LAMP_RECORDS:records,
 LAMP_STRIDE:stride,LAMP_SIDE:meta+4,LAMP_SHIFT:Math.log2(width),
 LAMP_X_MASK:width-1,LAMP_CELL:cell+'.',LAMP_SCALE:coord+'.',
 LAMP_VERTICAL:vertical+'.',LAMP_REACH2:(reach*reach)+'.'
};
export function lampShader(source){
 return source.replace(/\bLAMP_[A-Z0-9_]+\b/g,key=>{
  if(!(key in constants))throw Error('Unknown lamp field '+key);
  return constants[key]
 })
}

// Old preview or detailed maps must never be interpreted as an index.
// Check once on the CPU, before the material can submit any draws.
export function isLampMap(map){
 const {width:w,height,data}=map.image;
 const get=i=>data[2*(meta+i)+1],side=get(4);
 return w===width&&height===width&&data.length===2*w*height&&
  get(0)===76&&get(1)===80&&get(2)===66&&get(3)===version&&
  side>=minSide&&side<=maxSide
}
export function checkLampMap(map){
 if(!isLampMap(map))throw Error('路灯阴影与程序版本不匹配，请刷新或重新构建。');
 return map
}
