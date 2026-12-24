import assert from 'node:assert/strict';
import {SX,ZAt} from '../grade/survey.mjs';

// The apartment survey and old campus grid disagree in this strip. Reject
// new crossings here until the underlying control points are reconciled.
export function checkSurveySeam(ways){
 const seam=SX(59);
 for(const {points} of ways)for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i];
  if((x<seam)===(u<seam))continue;
  const at=z+(v-z)*(seam-x)/(u-x);
  assert(at<Math.min(ZAt(58.999,-139),ZAt(59,-139))||at>=ZAt(59,-20),'survey seam crossing at '+at)
 }
}
