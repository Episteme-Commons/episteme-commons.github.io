// Draws one question and, once marked, its answer and working. Only the site's own drawings are parsed as markup.
import {rightText,parts} from './questions.mjs';
import {drawing} from './diagrams.mjs';
import {addLoad,addAct,addSolution} from './live';
type View=any;type Answer=number|string|null;
const el=(tag:string,cls='',text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const rich=(tag:string,cls:string,text:string)=>{const e=el(tag,cls);e.append(...parts(text).map((p:any)=>p.as?el(p.as,'',p.text):p.text));return e};
export const letters=['A','B','C','D'];
export function drawQuestion(v:View,name:string,answer:Answer,change:(a:Answer)=>void,head=''){
 const box=el('div','q');
 const field=el('fieldset') as HTMLFieldSetElement,legend=el('legend');
 if(head)legend.append(el('span','q-head',head));
 legend.append(rich('span','q-prompt',v.prompt));field.append(legend);
 // An exam keeps its figures still: there are only 72 seconds for a question.
 if(v.figure){const f=el('div','q-figure');field.append(f);if(v.act)addAct(f,v,answer,change);else{f.innerHTML=drawing(v.figure);if(!v.plain)addLoad(f,v)}}
 if(v.act);
 else if(v.kind==='number'){
  const row=el('div','q-number'),label=el('label','',v.unit?'Your answer in '+v.unit:'Your answer') as HTMLLabelElement;
  const input=el('input','field') as HTMLInputElement,id=name+'-n';
  input.type='text';input.inputMode='text';input.autocomplete='off';input.maxLength=40;input.id=id;input.value=answer===null?'':String(answer);label.htmlFor=id;
  input.addEventListener('input',()=>change(input.value.trim()||null));
  const line=el('div','q-line');line.append(input);if(v.unit){const u=el('span','q-unit',v.unit);u.setAttribute('aria-hidden','true');line.append(u)}
  row.append(label,line);field.append(row);
 }else v.options.forEach((o:any,i:number)=>{
  const label=el('label','q-option') as HTMLLabelElement,input=el('input') as HTMLInputElement;
  input.type='radio';input.name=name;input.value=String(i);input.checked=answer===i;
  input.addEventListener('change',()=>change(i));
  const mark=el('span','q-letter',letters[i]);mark.setAttribute('aria-hidden','true');
  const body=el('span');body.append(rich('span','q-text',o.text),el('span','q-tag'));
  label.dataset.right=String(o.right);label.append(input,mark,body);field.append(label);
 });
 box.append(field);return box;
}
export function showMarked(box:HTMLElement,v:View,answer:Answer,m:{result:string;why:string},play=false){
 box.classList.add('marked');box.dataset.result=m.result;
 box.querySelectorAll<HTMLInputElement>('input:not([data-load])').forEach(i=>i.disabled=true);
 box.querySelectorAll<HTMLElement>('.q-option').forEach((o,i)=>{
  const tag=o.querySelector('.q-tag')!;
  if(v.options[i].right){o.classList.add('is-right');tag.textContent=answer===i?'Your answer, right':'Right answer'}
  else if(answer===i){o.classList.add('is-wrong');tag.textContent='Your answer, wrong'}
 });
 const out=el('div','q-answer');
 if(v.kind!=='choice')out.append(el('p','q-verdict',m.result==='right'?'Right.':m.result==='blank'?'You left this blank.':'Not quite.'));
 if(m.why)out.append(rich('p','',m.why));
 const p=el('p');p.append(rich('strong','','Answer: '+rightText(v)+(rightText(v).endsWith('.')?' ':'. ')),rich('span','',v.working));out.append(p);addSolution(out,v,play);
 box.append(out);return out;
}
// The field that takes the answer, not the slider that only moves the figure.
export const answerField=(box:HTMLElement)=>box.querySelector<HTMLInputElement>('input:checked')??box.querySelector<HTMLInputElement>('input:not([data-load])')!;
export const unanswered=(v:View)=>v.act?'Set your answer on the figure first.':v.kind==='number'?'Type a number first.':'Choose an answer first.';
export async function loadBanks(ids:string[]){
 return Promise.all(ids.map(async id=>{const r=await fetch('/questions/'+id.toLowerCase()+'.json');if(!r.ok)throw Error('Questions did not load');return r.json()}));
}
export function getStorage():any{
 try{return window.localStorage}catch{return {getItem(){throw Error()},setItem(){throw Error()}}}
}
