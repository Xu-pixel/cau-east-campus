// Static scene data for the release checks. Reuse one surveyed layout when
// Bun runs the entire suite. These tests never edit the model or geometry.
import {build} from '../grade/site.mjs';

export const releaseLayout=build({webLOD:true,filteredJoints:true});
