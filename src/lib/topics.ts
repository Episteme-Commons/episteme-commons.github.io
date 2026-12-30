import {pilotLessons,lessonHref} from './curriculum';
import {bankOf} from './banks';
export const topicOf=(l:any)=>({id:l.id,title:l.title,href:lessonHref(l.id),goals:l.outcomes.map((o:any)=>({id:o.id,action:o.action}))});
export const topics=pilotLessons.filter(l=>bankOf(l.id)).map(topicOf);
export const closeHref=(id:string)=>lessonHref(id)+'close/';
