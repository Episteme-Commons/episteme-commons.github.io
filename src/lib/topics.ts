import {pilotLessons,lessonHref} from './curriculum';
import {bankOf} from './banks';
import {levelsIn} from './questions.mjs';
export const topicOf=(l:any)=>({id:l.id,title:l.title,href:lessonHref(l.id),levels:levelsIn(bankOf(l.id)!) as number[],goals:l.outcomes.map((o:any)=>({id:o.id,action:o.action}))});
export const topics=pilotLessons.filter(l=>bankOf(l.id)).map(topicOf);
export const closeHref=(id:string,level=1)=>lessonHref(id)+(level>1?'level-'+level:'close')+'/';
