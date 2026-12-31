import {beamLabs} from './beam.mjs';
import {bendLabs} from './bend.mjs';
import {twistLabs} from './twist.mjs';
import {mohrLabs} from './mohr.mjs';
import {rodLabs} from './rod.mjs';
import {metalLabs} from './metal.mjs';
import {stuffLabs} from './stuff.mjs';
import {freeLabs} from './free.mjs';
import {restLabs} from './rest.mjs';
import {rubLabs} from './rub.mjs';
import {shapeLabs} from './shape.mjs';
import {goLabs} from './go.mjs';
import {sysLabs} from './sys.mjs';
import {gasLabs} from './gas.mjs';
import {steamLabs} from './steam.mjs';
// All figures to play with. title, hint, height(W), start, demo(u), draw(state,W), grips(state,W), move(state,id,x,y,W), says(state), goals, presets.
export const labs={...beamLabs,...bendLabs,...twistLabs,...mohrLabs,...rodLabs,...metalLabs,...stuffLabs,...freeLabs,...restLabs,...rubLabs,...shapeLabs,...goLabs,...sysLabs,...gasLabs,...steamLabs};
