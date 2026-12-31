import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import {view,show,parts} from '../src/lib/questions.mjs';
const lessons=['F00-01','F00-02','F00-03','M01-01','M01-02','M01-03','M01-04','M01-05','M01-06','M01-07','M01-08','M02-01','M02-02','M02-04','M02-05','M02-06','M03-01','M03-02','M03-03','M03-04','M03-05','M03-08','P02-01','P02-02','P02-03','P02-04','P02-05','P02-08','E03-01','E03-02','E03-03','E03-04','E03-05','E03-06','E03-07','E03-08','E03-09','E03-10','E03-11','E03-12','E04-01','E04-02','E04-03','E04-04','E04-05','E04-06','E04-07','E04-08','E04-09','E04-10','E04-11','E04-12','E04-13','E04-14','M03-06','M03-07','E05-01','E05-02','E05-03','E05-04','E05-05','E05-06','E05-07','E05-08','E05-09','E05-10','E05-11','E05-12','E06-01','E06-02','E06-03','E06-04','E06-05','E06-06','E06-07','E06-08','E06-09','E06-10','M02-03','M03-09','P02-06','E07-01','E07-02','E07-03','E07-04','E07-05','E07-06','E07-07','E07-08','E07-09','E07-10','E08-01','E08-02','E08-03','E08-04','E08-05','E08-06','E08-07','E08-09','E08-11','M04-01','M04-02','M04-03','M04-04','M04-05','M04-06','M04-07','M04-08','E08-08','E08-10','E08-12','F00-04','C09-01','C09-02','C09-03','C09-04','C09-05','C09-06','C09-07','C09-08','C09-09','C09-10','M03-10','F00-05','P02-07','R10-01','R10-02','R10-03','R10-04','R10-05','R10-06','R10-07','R10-08','R10-09','R10-10'];
const banks=lessons.map(id=>JSON.parse(fs.readFileSync('curriculum/questions/'+id.toLowerCase()+'.json','utf8')));
const find=(id:string)=>banks.flatMap(b=>b.questions).find((q:any)=>q.id===id);
const record=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('episteme.questions.v1')??'null'));
const study=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('episteme.study.v1')??'null'));
const complete=(page:Page,ids=lessons)=>page.addInitScript(ids=>{if(!localStorage.getItem('episteme.study.v1'))localStorage.setItem('episteme.study.v1',JSON.stringify({version:1,completed:ids,reviews:[],journal:[]}))},ids);
async function fill(page:Page,item:any,how:'right'|'wrong',asChoice:boolean){
 const v:any=view(find(item.id),item,asChoice),box=page.locator('[data-question]');
 await expect(box.locator('.q-prompt')).toHaveText(parts(v.prompt).map((p:any)=>p.text).join(''));
 if(v.act){const values=v.kind==='sketch'?v.answer:[v.answer],sliders=box.locator('.q-sliders input');for(const [i,x] of values.entries())await sliders.nth(i).fill(String(how==='right'?v.act.min+Math.round((x-v.act.min)/v.act.step)*v.act.step:v.act.max))}
 else if(v.kind==='number')await box.getByRole('textbox').fill(how==='right'?show(v.answer):'98765');
 else await box.locator('.q-option').nth(v.options.findIndex((o:any)=>o.right===(how==='right'))).click();
}
// Answers the drawn set: r = right, w = wrong, anything else = blank.
async function answer(page:Page,plan:string,asChoice=false){
 const s=await record(page),a=asChoice?s.exam:(Object.values(s.closings) as any[]).find(c=>c.active).active;
 for(const [i,item] of a.items.entries()){
  if(plan[i]==='r'||plan[i]==='w')await fill(page,item,plan[i]==='r'?'right':'wrong',asChoice);
  await page.locator('[data-next]').click();
 }
 await page.getByRole('button',{name:'Submit now'}).click();
}
async function clean(page:Page){
 const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
}
test('in-lesson question: names the slip, allows a retry, then new numbers',async({page})=>{
 await page.goto('/learn/m01-01/');await expect(page.locator('.ask .q')).toHaveCount(12);
 const ask=page.locator('.ask').nth(1),prompt=ask.locator('.q-prompt');
 const [a,b,c]=(await prompt.innerText()).match(/\d+/g)!.map(Number);
 await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByRole('status')).toHaveText('Type a number first.');
 await ask.getByRole('textbox').fill('ten');await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByRole('status')).toContainText('number only');
 await ask.getByRole('textbox').fill(String((a+b)*c));await ask.getByRole('textbox').press('Enter');
 await expect(ask.getByRole('status')).toContainText('You added first');await expect(ask.locator('.q-answer')).toHaveCount(0);
 await ask.getByRole('textbox').fill(String(a+b*c));await ask.getByRole('button',{name:'Check'}).click();
 await expect(ask.locator('.q-answer')).toContainText('Right.');await expect(ask.locator('.q-answer')).toContainText('Answer: '+(a+b*c));
 await ask.getByRole('button',{name:'Try other numbers'}).click();await expect(ask.getByRole('textbox')).toBeFocused();await expect(ask.getByRole('textbox')).toHaveValue('');
 const choice=page.locator('.ask').first();
 await choice.locator('.q-option[data-right=false]').first().click();await choice.getByRole('button',{name:'Check'}).click();
 await expect(choice.getByRole('status')).toContainText('Try again');await choice.getByRole('button',{name:'Show the answer'}).click();
 await expect(choice.locator('.q-option[data-right=true]')).toContainText('Right answer');
 expect(await record(page)).toBeNull();
});
test('a topic: fail, get new questions, pass, retry misses, sit the exam',async({page})=>{
 await page.goto('/exam/');await expect(page.getByRole('heading',{name:'No completed topics yet'})).toBeVisible();
 await page.goto('/learn/f00-02/');await page.locator('#lesson .level-card').getByRole('link',{name:'Take the check'}).click();
 await page.getByRole('button',{name:'Start'}).click();const first=(await record(page)).closings['F00-02'].active.items.map((i:any)=>i.id);
 await answer(page,'rrrrrrrwwb');
 await expect(page.locator('[data-result] h1')).toHaveText('7 out of 10');await expect(page.locator('[data-summary]')).toContainText('You need 8');
 expect((await study(page)).completed).toEqual([]);expect((await study(page)).journal).toHaveLength(2);
 await page.getByLabel('Hide questions I got right').check();await expect(page.locator('[data-review] .q:visible')).toHaveCount(3);
 await page.getByRole('button',{name:'Take a new set'}).click();
 const second=(await record(page)).closings['F00-02'].active.items.map((i:any)=>i.id);expect(second.filter((x:string)=>first.includes(x))).toEqual([]);
 await answer(page,'rrrrrrrrrw');
 await expect(page.locator('[data-summary]')).toContainText('Level 1 passed');expect((await study(page)).completed).toEqual(['F00-02']);
 await expect(page.getByRole('link',{name:/^Next: Level 2/})).toBeVisible();
 // Missed questions wait until tomorrow, then clear after two right answers.
 await page.goto('/study/');await expect(page.locator('[data-study-count]')).toHaveText('1 of 135 topics completed');
 await expect(page.locator('[data-retry-count]')).toHaveText('0 due · 4 later');await expect(page.locator('.journal-entry')).toHaveCount(3);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('episteme.questions.v1')!);s.missed=s.missed.slice(0,1).map((m:any)=>({...m,due:m.due-1,streak:1}));localStorage.setItem('episteme.questions.v1',JSON.stringify(s))});
 await page.reload();const box=page.locator('[data-retry-box]');
 const q=find((await record(page)).missed[0].id),prompt=await box.locator('.q-prompt').innerText();
 if(q.type==='choice')await box.locator('.q-option[data-right=true]').click();
 else{
  const sizes=Object.values(q.vars) as any[][],rows=sizes.reduce((a:any[],v)=>a.flatMap(r=>v.map((_,i)=>[...r,i])),[[]]);
  await box.getByRole('textbox').fill(show((rows.map(vars=>view(q,{id:q.id,vars,order:[0,1,2,3]})) as any[]).find(v=>v.prompt===prompt).answer));
 }
 await box.getByRole('button',{name:'Check'}).click();await expect(box.getByRole('status')).toHaveText('Right again. This question is cleared.');
 await box.getByRole('button',{name:'Continue'}).click();await expect(page.locator('[data-retry-empty]')).toHaveText('All missed questions are cleared.');
 // Exam from the one completed topic: 6 right, 3 wrong, 1 blank = 15.
 await page.getByRole('link',{name:'Final exam',exact:true}).first().click();
 await expect(page.locator('[data-topics] li')).toHaveText([/^Measurement, units and uncertainty.*level 1/]);
 await page.getByText('10 questions').click();await page.getByRole('button',{name:'Start the clock'}).click();
 await expect(page.locator('[data-time]')).toContainText(/^1[12]:\d\d left$/);
 for(const x of await page.locator('[data-palette] button').all()){await x.click();await expect(page.locator('[data-question] .q-option')).toHaveCount(4)}
 await page.locator('[data-palette] button').first().click();
 await answer(page,'rrrrrrwwwb',true);
 await expect(page.locator('[data-result] h1')).toHaveText('15 out of 30');await expect(page.locator('[data-summary]')).toContainText('6 right, 3 wrong, 1 blank');
 await expect(page.locator('[data-extra]')).toContainText('3 marks');await expect(page.locator('[data-weak] tbody tr')).toHaveCount(1);
 await page.goto('/exam/');await page.getByRole('button',{name:/15 out of 30/}).click();await expect(page.locator('[data-result] h1')).toHaveText('15 out of 30');
});
test('levels: skip ahead by a check, then the exam reaches that level',async({page})=>{
 await page.goto('/learn/e03-11/#level-3');await expect(page.locator('#level-3')).toBeVisible();await expect(page.locator('#lesson')).toBeHidden();
 await expect(page.locator('.step-nav [aria-current]')).toContainText('GATE and BARC');await expect(page.locator('#level-3 .drawing').first()).toBeVisible();
 await page.locator('#level-3 .level-card').getByRole('link',{name:'Take the check'}).click();await expect(page).toHaveURL(/level-3\/$/);
 await page.getByRole('button',{name:'Start'}).click();const items=(await record(page)).closings['E03-11.L3'].active.items;expect(items).toHaveLength(5);
 for(const i of items)expect(find(i.id).level).toBe(3);
 await answer(page,'rrrrw');await expect(page.locator('[data-summary]')).toContainText('Level 3 passed');expect((await study(page)).completed).toEqual(['E03-11']);
 await page.getByRole('link',{name:/^Next: Level 4/}).click();await expect(page.locator('.level-number.passed')).toHaveCount(3);await expect(page.locator('#level-4')).toBeVisible();
 await page.goto('/study/');await expect(page.locator('[data-progress-id="E03-11"] [data-progress-status]')).toHaveText('Level 3 of 4');
 await page.goto('/exam/');await expect(page.locator('[data-topics] li')).toContainText('up to level 3');await page.getByText('20 questions').click();await page.getByRole('button',{name:'Start the clock'}).click();
 const levels=(await record(page)).exam.items.map((i:any)=>find(i.id).level??1);expect(Math.max(...levels)).toBe(3);
});
for(const theme of ['light','dark'])for(const width of [375,1280])test('levels are accessible '+theme+' '+width,async({page})=>{
 await page.setViewportSize({width,height:812});await page.addInitScript(t=>localStorage.setItem('episteme.theme',t),theme);
 for(const n of [2,3,4]){await page.goto('/study/');await page.goto('/learn/e03-11/#level-'+n);await page.evaluate(()=>document.fonts.ready);await clean(page)}
 await page.goto('/learn/e03-11/level-3/');await clean(page);
});
test('exam draws evenly from completed topics and submits itself',async({page})=>{
 await complete(page);await page.clock.install({time:new Date('2027-01-05T09:00:00')});
 await page.goto('/exam/');await page.getByText('100 questions').click();await page.getByRole('button',{name:'Start the clock'}).click();
 await expect(page.locator('[data-time]')).toContainText(/^(120:00|119:5\d) left$/);
 const items=(await record(page)).exam.items;expect(items).toHaveLength(100);const share=Math.floor(100/lessons.length);for(const id of lessons)expect([share,share+1]).toContain(items.filter((i:any)=>i.id.startsWith(id)).length);
 await fill(page,items[0],'right',true);await page.getByRole('button',{name:'Mark to revisit'}).click();
 await page.clock.runFor(60000);await page.reload();
 await expect(page.getByRole('button',{name:'Question 1, answered, marked to revisit'})).toBeVisible();await expect(page.locator('[data-time]')).toContainText(/^11[89]:/);
 await fill(page,items[0],'right',true);
 await page.goto('/study/');await page.clock.fastForward('03:00:00');await page.goto('/exam/');
 await expect(page.locator('[data-result] h1')).toHaveText('3 out of 300');await expect(page.locator('[data-announce]')).toContainText('Time ran out');
});
test('closing set survives a reload; earlier studied marks are kept and can be reopened',async({page})=>{
 await complete(page,['F00-02']);await page.goto('/learn/f00-02/close/');await expect(page.locator('[data-standing]')).toContainText('still counts as completed');
 await page.getByRole('button',{name:'Start'}).click();const items=(await record(page)).closings['F00-02'].active.items;
 await fill(page,items[0],'right',false);await page.locator('[data-next]').click();await page.reload();
 await expect(page.locator('.q-head')).toHaveText('Question 2 of 10');await expect(page.locator('[data-answered]')).toHaveText('1 of 10 answered');
 await page.getByRole('button',{name:'Submit'}).click();await page.getByRole('button',{name:'Submit now'}).click();
 await expect(page.locator('[data-summary]')).toContainText('stays completed');expect((await study(page)).completed).toEqual(['F00-02']);
 await page.goto('/learn/f00-02/');await page.getByRole('button',{name:'Reopen topic'}).click();
 await expect(page.locator('[data-study-feedback]')).toContainText('Topic reopened');expect((await study(page)).completed).toEqual([]);
});
test('unreadable question record is kept and a set still works',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('episteme.questions.v1','{broken'));
 await page.goto('/learn/f00-01/close/');await expect(page.locator('[data-storage]')).toBeVisible();
 await page.getByRole('button',{name:'Start'}).click();await page.locator('.q-option').first().click();
 await page.getByRole('button',{name:'Submit'}).click();await page.getByRole('button',{name:'Submit now'}).click();
 await expect(page.locator('[data-review] .q')).toHaveCount(10);expect(await page.evaluate(()=>localStorage.getItem('episteme.questions.v1'))).toBe('{broken');
});
test('keyboard only',async({page})=>{
 await page.goto('/learn/f00-01/close/');await page.getByRole('button',{name:'Start'}).press('Enter');
 await page.keyboard.press('Space');await expect(page.locator('[data-answered]')).toHaveText('1 of 10 answered');
 await page.keyboard.press('ArrowDown');await expect(page.locator('[data-question] input').nth(1)).toBeChecked();
 await page.keyboard.press('Enter');await expect(page.locator('.q-head')).toHaveText('Question 2 of 10');await expect(page.locator('[data-question] input').first()).toBeFocused();
});
test('without JavaScript the lesson questions and answers are readable',async({browser})=>{
 const page=await(await browser.newContext({javaScriptEnabled:false})).newPage();await page.goto('http://127.0.0.1:4173/learn/f00-02/');
 await expect(page.locator('.ask details')).toHaveCount(12);await page.locator('.ask summary').first().click();await expect(page.locator('.ask details p').first()).toBeVisible();
 for(const url of ['/exam/','/learn/f00-02/close/']){await page.goto('http://127.0.0.1:4173'+url);await expect(page.locator('main noscript .notice')).toBeVisible()}
});
for(const theme of ['light','dark'])for(const width of [375,1280])test('question pages are accessible '+theme+' '+width,async({page})=>{
 await page.setViewportSize({width,height:812});await page.addInitScript(t=>localStorage.setItem('episteme.theme',t),theme);await complete(page);
 await page.goto('/learn/f00-02/close/');await page.evaluate(()=>document.fonts.ready);await clean(page);
 await page.getByRole('button',{name:'Start'}).click();await clean(page);await answer(page,'rwrwrwrwrb');await clean(page);
 await page.goto('/exam/');await expect(page.locator('[data-lengths] input')).toHaveCount(5);await clean(page);
 await page.getByRole('button',{name:'Start the clock'}).click();await page.locator('.q-option').first().click();await clean(page);
 await page.getByRole('button',{name:'Submit'}).click();await clean(page);await page.getByRole('button',{name:'Submit now'}).click();await clean(page);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('episteme.questions.v1')!);s.missed.forEach((m:any)=>m.due--);localStorage.setItem('episteme.questions.v1',JSON.stringify(s))});
 await page.goto('/study/');await expect(page.locator('[data-retry-box] .q')).toBeVisible();await clean(page);
});
for(const width of [1001,1010,1060])test('header fits at '+width,async({page})=>{
 await page.setViewportSize({width,height:800});await page.goto('/exam/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 expect(await page.locator('.header-row').evaluate(r=>{const b=[...r.children].map(c=>c.getBoundingClientRect()).filter(x=>x.width).sort((a,b)=>a.left-b.left);return b.every((x,i)=>!i||x.left>=b[i-1].right-1)})).toBeTruthy();
});

const live=(page:Page,id:string)=>page.locator(`xpath=//*[contains(@data-ask,'"id":"${id}"')]`);
test('turn the element: keys, a slip, then the solution in pictures',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/learn/e03-11/#level-2');
 const ask=live(page,'E03-11.q83'),slider=ask.getByRole('slider',{name:'Angle'});
 await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByRole('status')).toHaveText('Set your answer on the figure first.');
 const [sx,sy,t]=(await ask.locator('.q-prompt').innerText()).match(/\d+(\.\d)?/g)!.map(Number),right=Math.round(Math.atan2(2*t,sx-sy)*90/Math.PI);
 await slider.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await expect(slider).toHaveAttribute('aria-valuetext','2°');
 await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByRole('button',{name:'Show the answer'})).toBeVisible();await expect(ask.locator('.q-solution')).toHaveCount(0);
 await slider.fill(String(right));await ask.getByRole('button',{name:'Check'}).click();await expect(ask.locator('.q-answer')).toContainText('Answer: '+right+'°');
 const solution=ask.getByRole('group',{name:'Solution in pictures'}),next=solution.getByRole('button',{name:'Next step'});
 await expect(solution).toContainText('Step 1 of 5');const first=await solution.locator('.q-say').innerText();
 await next.click();await expect(solution).toContainText('Step 2 of 5');await expect(solution.locator('.q-say')).not.toHaveText(first);
 for(let i=0;i<3;i++)await next.click();await expect(next).toBeDisabled();await expect(solution.getByRole('button',{name:'Play all'})).toBeFocused();
 await clean(page);
});
test('sketch the moment line by dragging',async({page})=>{
 await page.goto('/learn/e03-08/#level-2');const ask=live(page,'E03-08.q70');await ask.scrollIntoViewIfNeeded();
 const figure=await ask.locator('.q-act').boundingBox(),x=figure!.x+figure!.width*(50+280/3)/380,y=(v:number)=>figure!.y+figure!.height*(305-v*5.5)/325;
 await page.mouse.move(x,y(0));await page.mouse.down();await page.mouse.move(x,y(12),{steps:4});await page.mouse.up();
 await expect(ask.getByRole('slider',{name:'Moment at 2 m'})).toHaveValue('12');await expect(ask.getByRole('slider',{name:'Moment at 4 m'})).toHaveValue('0');
 await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByRole('status')).toContainText('Look again at the value');
});
test('a figure takes its load once, then rests; less motion keeps it still',async({page})=>{
 for(const motion of ['reduce','no-preference'] as const){
  await page.emulateMedia({reducedMotion:motion});await page.goto('/study/');await page.goto('/learn/e03-08/#level-2');
  const ask=live(page,'E03-08.q31'),load=ask.getByRole('slider',{name:'Put the load on'});await ask.scrollIntoViewIfNeeded();
  if(motion==='reduce'){await page.waitForTimeout(500);await expect(load).toHaveValue('0')}
  else{await expect.poll(()=>load.inputValue()).not.toBe('0');await expect(load).toHaveValue('0',{timeout:6000})}
  const still=await ask.locator('svg').innerHTML();await load.fill('60');expect(await ask.locator('svg').innerHTML()).not.toBe(still);
  await ask.getByRole('textbox').fill('1');await expect(ask.getByRole('status')).toHaveText('');
 }
});
for(const theme of ['light','dark'])for(const width of [375,1280])test('answers on a figure are accessible '+theme+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({colorScheme:theme as any,reducedMotion:'reduce'});await page.goto('/learn/e03-08/#level-3');
 const ask=live(page,'E03-08.q71');await ask.getByRole('slider').first().fill('5');await ask.getByRole('button',{name:'Check'}).click();await ask.getByRole('button',{name:'Show the answer'}).click();await expect(ask.locator('.q-solution')).toBeVisible();await clean(page);
});
test('tilt the board to the friction angle',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/learn/e03-03/#level-2');const ask=live(page,'E03-03.q31'),mu=Number((await ask.locator('.q-prompt').innerText()).match(/0\.\d+/)![0]),angle=Math.round(Math.atan(mu)*180/Math.PI);
 await ask.getByRole('slider',{name:'Angle'}).fill(String(angle));await ask.getByRole('button',{name:'Check'}).click();await expect(ask.locator('.q-answer')).toContainText('Answer: '+angle+'°');await clean(page);
});
test('move a level line to the centroid of a section',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/learn/e03-04/#level-2');const ask=live(page,'E03-04.q31'),a=Number((await ask.locator('.q-prompt').innerText()).match(/on top is (\d+)/)![1]),y=Math.round((100000+2200*a)/(2000+20*a));
 await ask.getByRole('slider',{name:'Height'}).fill(String(y));await ask.getByRole('button',{name:'Check'}).click();await expect(ask.locator('.q-solution')).toBeVisible();await expect(ask.locator('.q-answer')).toContainText('mm');await clean(page);
});
test('turn an arrow to the direction of a support force',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/learn/e03-01/#level-2');const ask=live(page,'E03-01.q31'),a=Number((await ask.locator('.q-prompt').innerText()).match(/acts (\d) m/)![1]),angle=Math.round(Math.atan((3-.75*a)/a)*180/Math.PI);
 await ask.getByRole('slider',{name:'Direction'}).fill(String(angle));await ask.getByRole('button',{name:'Check'}).click();await expect(ask.locator('.q-solution')).toBeVisible();await expect(ask.getByText('Right.')).toBeVisible();await clean(page);
});
test('choose the carbon content of a steel on its diagram',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/learn/e03-12/#level-2');const ask=live(page,'E03-12.q31'),a=Number((await ask.locator('.q-prompt').innerText()).match(/end, (\d+)%/)![1]);
 await ask.getByRole('slider',{name:'Carbon'}).fill((.02+.0075*a).toFixed(2));await ask.getByRole('button',{name:'Check'}).click();await expect(ask.getByText('Right.')).toBeVisible();await expect(ask.locator('.q-solution')).toBeVisible();await clean(page);
});
test('push the piston and find a state under the dome',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [topic,find,value] of [['e04-12',/of (\d+)%/,(a:number)=>(100/(100-a))**2.5],['e04-11',/s = ([\d.]+) kJ/,(a:number)=>(a-.649)/7.5],['e04-08',/by ([\d.]+) kJ/,(a:number)=>300*Math.exp(a/4.18)],['e04-07',/at (\d+) K/,(a:number)=>30000/a],['e04-01',/has (\d+) kPa more/,(a:number)=>5*Math.round(200*a/9.81)],['e04-14',/holds (\d+) g/,(a:number)=>{const L=Math.log(a*101.325/(622+a)/.6112);return 243.12*L/(17.62-L)}],['e05-02',/lies (\d+) m below/,(a:number)=>Math.round((1.5+.75/(a+1.5))/.05)*.05]] as const){
  await page.goto(`/learn/${topic}/#level-2`);const ask=live(page,topic.toUpperCase()+'.q31'),a=Number((await ask.locator('.q-prompt').innerText()).match(find)![1]),step=topic==='e04-12'?1:topic==='e04-11'||topic==='e05-02'?2:0;
  await ask.locator('.q-sliders input').fill(String(Number(value(a).toFixed(step))));await ask.getByRole('button',{name:'Check'}).click();await expect(ask).toContainText('Right.');await expect(ask).toContainText('See the solution in pictures');
 }
 await expect(page.locator('body')).not.toContainText('r^0');
});
