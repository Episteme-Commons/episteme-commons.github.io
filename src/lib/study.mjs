// Device-local study record. Calendar days use the user's local date, encoded as
// an integer UTC day number to avoid daylight-saving shifts in date arithmetic.
export const STUDY_KEY='episteme.study.v1';
export const INTERVALS=Object.freeze([1,3,7,14,30]);
export const today=(date=new Date())=>Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
export const dayLabel=day=>new Date(day*86400000).toISOString().slice(0,10);
export const emptyStudy=()=>({version:1,completed:[],reviews:[],journal:[]});
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9._-]{1,100}$/.test(x);
const validDay=x=>Number.isSafeInteger(x)&&x>=0&&x<100000;
const nonempty=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
export function validateStudy(s){
 if(!s||s.version!==1||!Array.isArray(s.completed)||!Array.isArray(s.reviews)||!Array.isArray(s.journal))return false;
 if(s.completed.length>135||s.reviews.length>10000||s.journal.length>1000)return false;
 return s.completed.every(validId)&&new Set(s.completed).size===s.completed.length
 &&s.reviews.every(r=>r&&validId(r.id)&&Number.isInteger(r.level)&&r.level>=0&&r.level<INTERVALS.length&&validDay(r.due)&&validDay(r.lastDay)&&r.due===r.lastDay+INTERVALS[r.level]&&['again','remembered'].includes(r.rating))&&new Set(s.reviews.map(r=>r.id)).size===s.reviews.length
 &&s.journal.every(n=>n&&validId(n.id)&&validId(n.lesson)&&validDay(n.date)&&nonempty(n.error,1000)&&nonempty(n.correction,1000))&&new Set(s.journal.map(n=>n.id)).size===s.journal.length;
}
export function readStudy(storage){
 try{
 const raw=storage.getItem(STUDY_KEY);
 const state=raw===null?emptyStudy():JSON.parse(raw);
 if(!validateStudy(state))throw new Error('Unrecognized saved study record');
 return {state,ok:true};
 }catch{return {state:emptyStudy(),ok:false};}
}
export function writeStudy(storage,change){
 const loaded=readStudy(storage);if(!loaded.ok)return loaded;
 try{
 const state=change(loaded.state);if(!validateStudy(state))throw new Error('Invalid study record');
 storage.setItem(STUDY_KEY,JSON.stringify(state));return {state,ok:true};
 }catch{return {state:loaded.state,ok:false};}
}
export function markComplete(state,id,done){
 if(!validId(id))throw new Error('Invalid lesson ID');
 return {...state,completed:done?[...new Set([...state.completed,id])]:state.completed.filter(x=>x!==id)};
}
export function rateRecall(state,id,rating,day=today()){
 if(!validId(id)||!validDay(day)||!['again','remembered'].includes(rating))throw new Error('Invalid review');
 const old=state.reviews.find(r=>r.id===id);
 // Repeated same-day success does not skip intervals; an "again" always resets.
 const level=rating==='again'||!old?0:day>=old.due?Math.min(old.level+1,INTERVALS.length-1):old.level;
 // Early successful recall keeps its existing deadline and cannot push it forward.
 if(rating==='remembered'&&old&&day<old.due)return state;
 const entry={id,level,lastDay:day,due:day+INTERVALS[level],rating};
 return {...state,reviews:[...state.reviews.filter(r=>r.id!==id),entry]};
}
export function addNote(state,note){
 if(state.journal.some(n=>n.id===note.id))throw new Error('Duplicate journal ID');
 return {...state,journal:[{...note,error:note.error.trim(),correction:note.correction.trim()},...state.journal]};
}
export const removeNote=(state,id)=>({...state,journal:state.journal.filter(n=>n.id!==id)});
