// Site metres. Z increases south. The two buildings are identified in
// the reference views. Bay spacing, soffit level and the offset along the road
// are estimates. Keep the walkway out of the list of ground obstacles.
export const hall={west:-153.28,east:-124.884,north:-136.79,south:-91.285};
export const bridge={west:-167.25,east:hall.west,z:-114.68,depth:4.54,base:4.04,roof:8.68};
export const entranceRamp={west:-164.93,east:-163.42,north:-139.25,south:-130.21};
export function rampLevel(z){
 const {north,south}=entranceRamp;
 return .554-(z-north)*.622/(south-north)
}
