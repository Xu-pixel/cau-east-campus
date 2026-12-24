import {makeLabels} from './labels.mjs';
import * as T from 'three/webgpu';
import {occlusionMap as ground} from './groundMap.mjs';

export const occlusionMap=(data,wear)=>ground(T,data,wear);
export const textSigns=data=>makeLabels(T,data);
