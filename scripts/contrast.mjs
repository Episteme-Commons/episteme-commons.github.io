import fs from 'node:fs';
import assert from 'node:assert/strict';
const css=fs.readFileSync(new URL('../src/styles/tokens.css',import.meta.url),'utf8');
const read=block=>Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([,k,v])=>[k,v.trim()]));
const blocks=css.match(/\{[^}]*\}/g);
const light=read(blocks[0]),dark={...light,...read(blocks[1])};
function resolve(tokens,k){const v=tokens[k];return v.startsWith('var(')?resolve(tokens,v.slice(6,-1)):v;}
function lum(hex){const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255);return rgb.map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[0.2126,0.7152,0.0722][i],0);}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const pairs=[
 ['ink','paper',4.5],['ink','panel',4.5],['muted','paper',4.5],['muted','panel',4.5],
 ['accent','paper',4.5],['accent','panel',4.5],['accent-ink','accent-surface',4.5],
 ['ink','accent-surface',4.5],['muted','accent-surface',4.5],['notice','notice-bg',4.5],
 ['on-accent','accent',4.5],['control-border','paper',3],['control-border','panel',3],['focus','paper',3],['focus','panel',3]
];
for(const [theme,tokens] of Object.entries({light,dark}))for(const [a,b,min] of pairs){const value=ratio(resolve(tokens,a),resolve(tokens,b));console.log(theme,a,b,value.toFixed(2),'>=',min);assert.ok(value>=min,`${theme}: ${a} vs ${b}`);}
console.log('PASS: 30 selected token-pair contrast checks; copper remains a graphic accent.');
