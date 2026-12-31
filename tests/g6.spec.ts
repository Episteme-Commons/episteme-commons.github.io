import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import {view,show} from '../src/lib/questions.mjs';
const lessonPaths=['/learn/f00-01/','/learn/f00-02/','/learn/f00-03/','/learn/f00-04/','/learn/f00-05/','/learn/m01-01/','/learn/m01-02/','/learn/m01-03/','/learn/m01-04/','/learn/m01-05/','/learn/m01-06/','/learn/m01-07/','/learn/m01-08/','/learn/m02-01/','/learn/m02-02/','/learn/m02-03/','/learn/m02-04/','/learn/m02-05/','/learn/m02-06/','/learn/m03-01/','/learn/m03-02/','/learn/m03-03/','/learn/m03-04/','/learn/m03-05/','/learn/m03-06/','/learn/m03-07/','/learn/m03-08/','/learn/m03-09/','/learn/m03-10/','/learn/m04-01/','/learn/m04-02/','/learn/m04-03/','/learn/m04-04/','/learn/m04-05/','/learn/m04-06/','/learn/m04-07/','/learn/m04-08/','/learn/p02-01/','/learn/p02-02/','/learn/p02-03/','/learn/p02-04/','/learn/p02-05/','/learn/p02-06/','/learn/p02-07/','/learn/p02-08/','/learn/e03-01/','/learn/e03-02/','/learn/e03-03/','/learn/e03-04/','/learn/e03-05/','/learn/e03-06/','/learn/e03-07/','/learn/e03-08/','/learn/e03-09/','/learn/e03-10/','/learn/e03-11/','/learn/e03-12/','/learn/e04-01/','/learn/e04-02/','/learn/e04-03/','/learn/e04-04/','/learn/e04-05/','/learn/e04-06/','/learn/e04-07/','/learn/e04-08/','/learn/e04-09/','/learn/e04-10/','/learn/e04-11/','/learn/e04-12/','/learn/e04-13/','/learn/e04-14/','/learn/e05-01/','/learn/e05-02/','/learn/e05-03/','/learn/e05-04/','/learn/e05-05/','/learn/e05-06/','/learn/e05-07/','/learn/e05-08/','/learn/e05-09/','/learn/e05-10/','/learn/e05-11/','/learn/e05-12/','/learn/e06-01/','/learn/e06-02/','/learn/e06-03/','/learn/e06-04/','/learn/e06-05/','/learn/e06-06/','/learn/e06-07/','/learn/e06-08/','/learn/e06-09/','/learn/e06-10/','/learn/e07-01/','/learn/e07-02/','/learn/e07-03/','/learn/e07-04/','/learn/e07-05/','/learn/e07-06/','/learn/e07-07/','/learn/e07-08/','/learn/e07-09/','/learn/e07-10/','/learn/e08-01/','/learn/e08-02/','/learn/e08-03/','/learn/e08-04/','/learn/e08-05/','/learn/e08-06/','/learn/e08-07/','/learn/e08-08/','/learn/e08-09/','/learn/e08-10/','/learn/e08-11/','/learn/e08-12/','/learn/c09-01/','/learn/c09-02/','/learn/c09-03/','/learn/c09-04/','/learn/c09-05/','/learn/c09-06/','/learn/c09-07/','/learn/c09-08/','/learn/c09-09/','/learn/c09-10/','/learn/r10-01/','/learn/r10-02/','/learn/r10-03/','/learn/r10-04/','/learn/r10-05/','/learn/r10-06/','/learn/r10-07/','/learn/r10-08/','/learn/r10-09/','/learn/r10-10/'];
test('all authored lessons can be completed in sequence and remain after reload',async({page})=>{
 // The test walks through every lesson, so its time limit grows with their number.
 test.setTimeout(lessonPaths.length*3_000);
 await page.goto(lessonPaths[0]);
 for(const [i,path] of lessonPaths.entries()){
  await expect(page).toHaveURL(new RegExp(path+'$'));
  await expect(page.getByText('Lesson preview',{exact:true})).toBeVisible();
  await expect(page.locator('[data-exercise]')).toHaveCount(3);
  await expect(page.locator('[data-recall]')).toHaveCount(5);
  const id=path.split('/')[2].toUpperCase(),bank=JSON.parse(fs.readFileSync('curriculum/questions/'+id.toLowerCase()+'.json','utf8')),levels=bank.questions.some((q:any)=>q.level);
  if(!levels)await page.getByRole('link',{name:'Practice',exact:true}).click();
  await expect(page.locator('[data-answer-draft]').first()).toBeVisible();
  if(!levels)await page.getByRole('link',{name:'Recall',exact:true}).click();
  await expect(page.locator('[data-recall]').first()).toBeVisible();
  if(!levels)await page.getByRole('link',{name:'Interview',exact:true}).click();
  // Completing a lesson now means passing its closing set of ten questions.
  await (levels?page.locator('#lesson .level-card').getByRole('link',{name:'Take the check'}):page.getByRole('link',{name:'Take the closing set'})).click();
  await page.getByRole('button',{name:'Start'}).click();
  const items=await page.evaluate(id=>JSON.parse(localStorage.getItem('episteme.questions.v1')!).closings[id].active.items,id);
  for(const item of items){
   const v:any=view(bank.questions.find((q:any)=>q.id===item.id),item);
   // Some answers are set with the slider under the figure, not typed.
   if(v.act)await page.locator('[data-question]').getByRole('slider').fill(String(v.answer));
   else if(v.kind==='number')await page.locator('[data-question]').getByRole('textbox').fill(show(v.answer));
   else await page.locator('[data-question] .q-option').nth(v.options.findIndex((o:any)=>o.right)).click();
   await page.locator('[data-next]').click();
  }
  await page.getByRole('button',{name:'Submit now'}).click();
  await expect(page.locator('[data-result] h1')).toHaveText('10 out of 10');
  await expect(page.locator('[data-summary]')).toContainText(levels?'Level 1 passed':'Topic completed');
  // With levels, the next step is level 2, so the walk goes on by address.
  if(levels&&i<lessonPaths.length-1)await page.goto(lessonPaths[i+1]);
  else if(i<lessonPaths.length-1)await page.getByRole('link',{name:/^Next: /}).click();
 }
 await page.goto('/study/');
 await expect(page.locator('[data-study-count]')).toHaveText('135 of 135 topics completed');
 await page.reload();
 await expect(page.locator('[data-study-count]')).toHaveText('135 of 135 topics completed');
 await page.goto(lessonPaths[0]);await page.getByRole('button',{name:'Reopen topic'}).click();
 await page.goto('/study/');await expect(page.locator('[data-study-count]')).toHaveText('134 of 135 topics completed');
});
test('recall from lesson persists on desk, early success leaves date, again resets',async({page})=>{
 await page.goto(lessonPaths[0]+'#recall');
 const card=page.locator('[data-recall-item]').first();
 await expect(card.getByRole('button',{name:'Remembered'})).toBeHidden();
 await card.getByText('Reveal answer').click();await card.getByRole('button',{name:'Remembered'}).click();
 await expect(card.locator('[data-review-status]')).toContainText('Next review');
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('episteme.study.v1')!));
 expect(stored.reviews[0].level).toBe(0);
 await page.goto('/study/');await expect(page.locator('[data-queue-count]')).toHaveText('0 due · 674 new');
 const match=page.locator('[data-recall-item="'+stored.reviews[0].id+'"]');await expect(match).toBeHidden();
 await page.getByLabel('Show scheduled reviews, too').check();
 await expect(match).toBeVisible();await match.getByText('Reveal answer').click();await match.getByRole('button',{name:'Remembered'}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('episteme.study.v1')!).reviews[0])).toEqual(stored.reviews[0]);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('episteme.study.v1')!);s.reviews[0].due--;s.reviews[0].lastDay--;localStorage.setItem('episteme.study.v1',JSON.stringify(s));});
 await page.reload();await expect(page.locator('[data-queue-count]')).toHaveText('1 due · 674 new');
 await match.getByText('Reveal answer').click();await match.getByRole('button',{name:'Again'}).click();
 await expect(page.locator('[data-queue-count]')).toHaveText('0 due · 674 new');
});
test('journal persists, renders text safely, exports and deletes',async({page})=>{
 await page.goto('/study/');
 await page.getByLabel('Lesson',{exact:true}).selectOption('F00-02');
 await page.getByLabel('My mistake or misconception').fill('<img src=x onerror=alert(1)>');
 await page.getByLabel('Correct reasoning or next action').fill('Retain units and conversion factors.');
 await page.getByRole('button',{name:'Save entry'}).click();
 await expect(page.locator('[data-journal-list]')).toContainText('<img src=x onerror=alert(1)>');
 await expect(page.locator('[data-journal-list] img')).toHaveCount(0);
 await page.reload();
 await expect(page.locator('[data-journal-list]')).toContainText('Retain units');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export study record'}).click();expect((await download).suggestedFilename()).toBe('episteme-study.json');
 await page.getByRole('button',{name:/Delete entry from/}).click();await expect(page.locator('[data-journal-list]')).toContainText('No journal entries');
});
test('corrupt storage is preserved and paper recall remains usable',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('episteme.study.v1','{invalid'));
 await page.goto('/study/');
 await expect(page.locator('[data-study-warning]')).toBeVisible();
 await expect(page.locator('[data-journal-form]')).toBeHidden();
 const card=page.locator('[data-recall-item]').first();
 await card.getByText('Reveal answer').click();await expect(card.locator('[data-answer] p')).toBeVisible();
 await expect(card.getByRole('button',{name:'Remembered'})).toBeHidden();
 expect(await page.evaluate(()=>localStorage.getItem('episteme.study.v1'))).toBe('{invalid');
});
for(const theme of ['light','dark']){
 for(const path of ['/study/','/learn/f00-02/','/learn/f00-04/','/learn/f00-05/','/learn/m01-01/','/learn/m01-02/','/learn/m01-03/','/learn/m01-04/','/learn/m01-05/','/learn/m01-06/','/learn/m01-07/','/learn/m01-08/','/learn/m02-01/','/learn/m02-02/','/learn/m02-03/','/learn/m02-04/','/learn/m02-05/','/learn/m02-06/','/learn/m03-01/','/learn/m03-02/','/learn/m03-03/','/learn/m03-04/','/learn/m03-05/','/learn/m03-06/','/learn/m03-07/','/learn/m03-08/','/learn/m03-09/','/learn/m03-10/','/learn/m04-01/','/learn/m04-02/','/learn/m04-03/','/learn/m04-04/','/learn/m04-05/','/learn/m04-06/','/learn/m04-07/','/learn/m04-08/','/learn/p02-01/','/learn/p02-02/','/learn/p02-03/','/learn/p02-04/','/learn/p02-05/','/learn/p02-06/','/learn/p02-07/','/learn/p02-08/','/learn/e03-01/','/learn/e03-02/','/learn/e03-03/','/learn/e03-04/','/learn/e03-05/','/learn/e03-06/','/learn/e03-07/','/learn/e03-08/','/learn/e03-09/','/learn/e03-10/','/learn/e03-11/','/learn/e03-12/','/learn/e04-01/','/learn/e04-02/','/learn/e04-03/','/learn/e04-04/','/learn/e04-05/','/learn/e04-06/','/learn/e04-07/','/learn/e04-08/','/learn/e04-09/','/learn/e04-10/','/learn/e04-11/','/learn/e04-12/','/learn/e04-13/','/learn/e04-14/','/learn/e05-01/','/learn/e05-02/','/learn/e05-03/','/learn/e05-04/','/learn/e05-05/','/learn/e05-06/','/learn/e05-07/','/learn/e05-08/','/learn/e05-09/','/learn/e05-10/','/learn/e05-11/','/learn/e05-12/','/learn/e06-01/','/learn/e06-02/','/learn/e06-03/','/learn/e06-04/','/learn/e06-05/','/learn/e06-06/','/learn/e06-07/','/learn/e06-08/','/learn/e06-09/','/learn/e06-10/','/learn/e07-01/','/learn/e07-02/','/learn/e07-03/','/learn/e07-04/','/learn/e07-05/','/learn/e07-06/','/learn/e07-07/','/learn/e07-08/','/learn/e07-09/','/learn/e07-10/','/learn/e08-01/','/learn/e08-02/','/learn/e08-03/','/learn/e08-04/','/learn/e08-05/','/learn/e08-06/','/learn/e08-07/','/learn/e08-08/','/learn/e08-09/','/learn/e08-10/','/learn/e08-11/','/learn/e08-12/','/learn/c09-01/','/learn/c09-02/','/learn/c09-03/','/learn/c09-04/','/learn/c09-05/','/learn/c09-06/','/learn/c09-07/','/learn/c09-08/','/learn/c09-09/','/learn/c09-10/','/learn/r10-01/','/learn/r10-02/','/learn/r10-03/','/learn/r10-04/','/learn/r10-05/','/learn/r10-06/','/learn/r10-07/','/learn/r10-08/','/learn/r10-09/','/learn/r10-10/']){
  test('G6 mobile axe '+theme+' '+path,async({page})=>{
   await page.setViewportSize({width:375,height:900});
   await page.addInitScript(theme=>localStorage.setItem('episteme.theme',theme),theme);
   await page.goto(path);await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   expect(report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  });
 }
}
