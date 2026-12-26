// Site metres. Kept independent of the scene builder for both 2D maps.
export const treeBeds=[
 [15,362.45,8.8],[37.5,362.45,12.4],[59,362.45,12.3],[91,362.45,8.2],[124.5,362.45,15.4],[151.2,362.45,10.67],
 [15,375.58,8.8],[33.46,375.58,11.62],[59.3,375.58,10.6],[98.5,375.58,6.1],[131.6,375.58,8.54],[151,375.58,10.82]
];
export const longSeats=[[6,21.1],[26.4,59.7],[65.3,71.4],[85.1,105],[110.5,138.8],[144.1,157.45]];
export const bellPlaza=[82,369.43,153.3,20.86];
export function courtLayout(l,n,r,b){
 const cols=4,rows=2;
 const courts=[];
 for(let j=0;j<cols;j++)for(let t=0;t<rows;t++)
  courts.push([l+(j+.5)*(r-l)/cols,n+(t+.5)*(b-n)/rows,j]);
 return {west:l<10,courts}
}
