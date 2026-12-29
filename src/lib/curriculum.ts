import slots from '../../curriculum/lesson-slots.json';
import pilot from '../../curriculum/pilot-lessons.json';
import atlas from '../../curriculum/atlas/pilot.json';

export const moduleTitles: Record<string,string> = {
 F00:'Scientific reasoning', M01:'Arithmetic & algebra', M02:'Geometry & vectors',
 M03:'Calculus & differential equations', M04:'Linear algebra & statistics', P02:'Fundamental physics',
 E03:'Mechanics & materials', E04:'Thermodynamics', E05:'Fluid mechanics', E06:'Heat & mass transfer',
 E07:'Machine design & dynamics', E08:'Manufacturing & industrial engineering', C09:'Control & system dynamics', R10:'Computational & experimental research'
};
export const allSlots = slots.lessons;
export const pilotLessons = pilot.lessons;
export const concepts = atlas.concepts;
export const relationships = atlas.relationships;
export const sources = atlas.sources;
export const groups = Object.entries(moduleTitles).map(([id,title]) => ({
 id, title, slots:allSlots.filter(s=>s.module===id), pilot:pilotLessons.filter(l=>l.id.startsWith(id+'-'))
}));
export const slotById = new Map(allSlots.map(s=>[s.id,s]));
export const pilotById = new Map(pilotLessons.map(s=>[s.id,s]));
export const conceptById = new Map(concepts.map(c=>[c.id,c]));
export const sourceById = new Map(sources.map(s=>[s.id,s]));
export const relationNames: Record<string,string> = {
 prerequisite_for:'Prerequisite for', supports:'Supports', relates_to:'Relates to', distinguishes_from:'Distinguishes from',
 contains:'Contains', represented_by:'Represented by', constrains:'Constrains'
};
export const lessonHref = (id:string) => '/learn/'+id.toLowerCase()+'/';
export const slotHref = (id:string) => pilotById.has(id) ? lessonHref(id) : '/curriculum/#'+id.toLowerCase();
export const conceptHref = (id:string) => '/atlas/#'+id;
