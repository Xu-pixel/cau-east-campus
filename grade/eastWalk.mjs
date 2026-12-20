import {residence} from './eastResidence.mjs';
import {college} from './eastCollege.mjs';
import {gym} from './eastGym.mjs';
import {eastStreet} from './eastStreet.mjs';
import {arrival} from './eastArrival.mjs';

export function eastWalk(api,plan){
 const s=eastStreet(api,plan);
 arrival(s,api);
 residence(s,api);
 college(s,api);
 gym(s,api)
}
