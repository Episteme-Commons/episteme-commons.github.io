// A short way to write a figure with sliders. Each slider: [name of the state, from, to, y, label, value as text, step].
import {clamp,snap,num,grip} from './beam.mjs';
import {rail} from './metal.mjs';
export const kit=(rails,lab)=>({
 ...lab,height:()=>lab.H,
 draw(s,W){return lab.pic(s,W,lab.facts(s))+rails.map(([id,a,b,y,name,show])=>rail(a,b,W).draw(y,name,show(s[id],s),'','')).join('')},
 grips:(s,W)=>rails.map(([id,a,b,y,name,show])=>grip(id,rail(a,b,W).at(s[id]),y,name,show(s[id],s))),
 move:(s,id,x,y,W)=>{const r=rails.find(r=>r[0]===id);return {...s,[id]:clamp(snap(rail(r[1],r[2],W).of(x),r[6]),r[1],r[2])}},
 says:s=>lab.talk(s,lab.facts(s)),
 goals:lab.goals.map(([text,ok])=>({text,done:s=>ok(s,lab.facts(s))})),
});
export const unit=(u,d=0)=>v=>num(v,d)+u;
