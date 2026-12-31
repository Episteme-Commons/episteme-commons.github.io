import {beamLabs} from './beam.mjs';
import {bendLabs} from './bend.mjs';
// All figures to play with. title, hint, height(W), start, demo(u), draw(state,W), grips(state,W), move(state,id,x,y,W), says(state), goals, presets.
export const labs={...beamLabs,...bendLabs};
