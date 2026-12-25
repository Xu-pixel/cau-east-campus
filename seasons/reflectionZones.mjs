// Horizontal receivers in final site metres. Raw block coordinates are
// transformed by the campus survey before either renderer sees a triangle.
// Keep material-specific glass apertures local to their respective shaders.
export const channelY=.171,pavingY=.035;
export function waterReceivers(Box3,Vector3){
 const channel=new Box3(new Vector3(23.48,.15,28.4),new Vector3(41.05,.2,31.8));
 const ground=new Box3(new Vector3(-750,-4,-850),new Vector3(720,8,730));
 return {channel,ground}
}
