// East campus, inside Southeast Gate. Layout positions are site metres.
// 315 is the existing path / crosswalk axis in the authoring grid. The
// opening and parking bays are estimates, not measured clearances.
import {SX,SZ} from './survey.mjs';

export const minzhu={
 west:SX(-34),east:SX(-13),north:SZ(269),south:SZ(390),
 z:SZ(315),half:2.16,soffit:3.54,portalHalf:4.19
};

// The former courts sit WEST of the avenue. Keep the cross street at
// z=387.8, the eastern garden paths and the service lane at x=-74 open.
export const parkingAprons=[
 [-159.28,360.94,-119.45,383.215],
 [-159.28,392.385,-78.46,412.515]
];
export const lotHeight=-.015, bayWidth=2.74, bayDepth=5.24;
// x, north edge, number of bays, direction towards aisle (+1 faces east).
export const bayRows=[
 [-155.36,363.74,6,1],[-142.16,363.74,6,-1],
 [-135.13,363.74,6,1],[-122.91,363.74,6,-1],
 [-155.36,394.48,6,1],[-142.16,394.48,6,-1],
 [-135.13,394.48,6,1],[-122.91,394.48,6,-1],
 [-115.15,394.48,6,1],[-102.55,394.48,6,-1],
 [-94.98,394.48,5,1],[-82.38,394.48,5,-1]
];
// A lowered kerb at either end of each aisle. All four footpaths in the
// road survey are 1.59 m deep. Only their existing stone panels are graded.
export const parkingCrossings=parkingAprons.flatMap(([,n,,s])=>{
 const rows=bayRows.filter(([,z])=>z>n&&z<s),axes=[];
 for(let i=0;i<rows.length;i+=2)axes.push((rows[i][0]+rows[i+1][0])/2);
 return [[n-1.59,1,axes],[s+1.59,-1,axes]]
});
