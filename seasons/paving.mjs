// Evaluate the surveyed design at the centre of each whole stone. Keep the
// same colour when its fragments belong to two different terrain triangles.
// Fill the narrow gaps between the source rectangles halfway from each side.
export function plazaRuns(rows){
 return rows.map(({north,south,west,east,bands})=>{
  const sorted=bands.slice().sort((a,b)=>a.left-b.left);
  return {north,south,west,east,stones:sorted.map(({right,color},i)=>({
   until:i+1<sorted.length?(right+sorted[i+1].left)/2:east,color
  }))}
 })
}

// Some original panels leave an 8–11 mm slot to suggest a straight seam.
// Close only those internal slots on the render mesh. The mortar is now
// drawn along the running bond. Leave the curb cutouts and nav mesh alone.
export function closePavingGaps(mesh,rows){
 if(!mesh.name.startsWith('29 地形/'))return;
 const p=mesh.position;
 for(let i=0;i<p.length;i+=3){
  if(mesh.color[i/3*4+3]!==5)continue;
  const x=p[i],z=p[i+2];
  const row=rows.find(r=>z>=r.north-.0001&&z<=r.south+.0001&&x>=r.west&&x<=r.east);
  if(!row)continue;
  for(let j=1;j<row.bands.length;j++){
   const left=row.bands[j-1].right,right=row.bands[j].left;
   if(Math.abs(right-left)>.02)continue;
   // The pre-cut mesh stores positions to 0.1 mm.
   if(Math.abs(x-left)<.0001||Math.abs(x-right)<.0001){
    p[i]=(left+right)*.5;
    break
   }
  }
 }
}

export function pavingSource(rows){
 const lines=['fn plazaTint(point:vec2f,center:vec2f,base:vec3f)->vec3f{'];
 const f=n=>n.toFixed(6);
 for(const {north,south,west,east,stones} of plazaRuns(rows)){
  lines.push(' if(point.y>='+f(north)+'&&point.y<'+f(south)+'&&point.x>='+f(west)+'&&point.x<'+f(east)+'){');
  // A balanced search evaluates at most five thresholds per paver. The
  // original pigments are constants, without another texture binding.
  function emit(start,end){
   if(end-start===1){
    const c=stones[start].color;
    const rgb=[c>>16,(c>>8)&255,c&255].map(v=>f(Math.pow(v/255,2.2)));
    lines.push(' return vec3f('+rgb.join(',')+');');
    return
   }
   const middle=(start+end)>>1;
   lines.push(' if(center.x<'+f(stones[middle-1].until)+'){');
   emit(start,middle);
   lines.push(' }else{');
   emit(middle,end);
   lines.push(' }')
  }
  emit(0,stones.length);
  lines.push(' }')
 }
 lines.push(' return base;','}');
 return lines.join('\n')
}
