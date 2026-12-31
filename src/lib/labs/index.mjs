import {beamLabs} from './beam.mjs';
import {bendLabs} from './bend.mjs';
import {twistLabs} from './twist.mjs';
import {mohrLabs} from './mohr.mjs';
import {rodLabs} from './rod.mjs';
// All figures to play with. title, hint, height(W), start, demo(u), draw(state,W), grips(state,W), move(state,id,x,y,W), says(state), goals, presets.
export const labs={...beamLabs,...bendLabs,...twistLabs,...mohrLabs,...rodLabs};
