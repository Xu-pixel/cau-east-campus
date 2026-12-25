// Site metres. The junction and the east gate are fixed survey points.
// The south edge of the dormitory court, both step noses and the centre line
// are parallel in plan. The three heights are estimates from photos 1 and 16.
const junction=70.65,gate=205.24220779220778;
export const southRoad=x=>60.55-(x-junction)*2.85/(gate-junction);
export const stepEdge=x=>southRoad(x)-4.502;
export const terrace={start:76.64,end:127.488,north:46.82,plateau:49.26,levels:[.036,.181,.326],depth:.467};
export function courtLevel(x,z){
 if(x<terrace.start||x>terrace.end||z<terrace.north)return;
 const d=stepEdge(x)-z;
 if(d<0)return;
 if(d<2*terrace.depth)return terrace.levels[Math.floor(d/terrace.depth)];
 return terrace.levels[2]*Math.min(1,(z-terrace.north)/(terrace.plateau-terrace.north))
}

// Adjust the pinned road atlas at decode time, including paint, curbs and
// crossings. Leave the tie-ins to other streets and both endpoints in place.
export function alignSouthRoad(x,z){
 if(x<=junction||x>=gate||z<45||z>74)return z;
 const kink=107.25602564102563;
 const previous=x<kink?60.55-1.425*(x-junction)/(kink-junction):59.125-1.425*(x-kink)/(gate-kink);
 return z+(southRoad(x)-previous)*Math.min(1,(z-45)/7,(74-z)/7)
}

// Engineering apron rises north from the edge of the carriageway. Preserve
// the street datum and tie back into the building plinth at the rear of the apron.
export const rampX=[-168,-153,-117,-84],rampZ=[-15.4,-12.63,-7.72,-3.945];
export function apronRise(x,z){
 if(x<=rampX[0]||x>=rampX[3]||z<=rampZ[0]||z>=rampZ[3])return 0;
 return .78*Math.min(1,(x-rampX[0])/(rampX[1]-rampX[0]),(rampX[3]-x)/(rampX[3]-rampX[2]),
  (z-rampZ[0])/(rampZ[1]-rampZ[0]),(rampZ[3]-z)/(rampZ[3]-rampZ[2]))
}
