import {test,expect,type Page} from '@playwright/test';
const lab=(page:Page,id:string)=>page.locator(`[data-lab="${id}"]`),calm=(page:Page)=>page.emulateMedia({reducedMotion:'reduce'});
test('a handle follows the pointer and the arrow keys, and a task is ticked only by the reader',async({page})=>{
 await calm(page);await page.goto('/learn/e03-08/');const box=lab(page,'beam-cut'),grip=box.locator('[data-grip=cut]');
 await box.scrollIntoViewIfNeeded();await expect(box.locator('[data-say]')).toContainText('only the support acts');await expect(box.locator('[data-done]')).toHaveCount(0);
 await grip.scrollIntoViewIfNeeded();const at=(await grip.locator('.dot').boundingBox())!,frame=(await box.locator('svg').boundingBox())!;
 await page.mouse.move(at.x+at.width/2,at.y+at.height/2);await page.mouse.down();await page.mouse.move(frame.x+frame.width*.85,at.y,{steps:6});await page.mouse.up();
 await expect(box.locator('[data-say]')).toContainText('the person down');await expect(box.locator('[data-goal]').first()).toHaveAttribute('data-done','');
 const now=Number(await grip.getAttribute('aria-valuenow'));await grip.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');
 expect(Number(await grip.getAttribute('aria-valuenow'))).toBeLessThan(now);
});
test('Play runs and pauses the figure, and presets change the beam',async({page})=>{
 await calm(page);await page.goto('/learn/e03-08/#level-2');const box=lab(page,'beam-box'),go=box.locator('[data-play]'),say=box.locator('[data-say]');
 await box.scrollIntoViewIfNeeded();const before=await say.textContent();await go.click();await expect(go).toHaveText('Pause');await expect(say).not.toHaveText(before!);
 await go.click();await expect(go).toHaveText('Play');const still=await say.textContent();await page.waitForTimeout(300);await expect(say).toHaveText(still!);
 await expect(box.locator('[data-done]')).toHaveCount(0);
 await box.getByRole('button',{name:'Couple'}).click();await expect(say).toContainText('Move the couple');await expect(box.getByRole('button',{name:'Couple'})).toHaveAttribute('aria-pressed','true');
});
test('a figure moves once by itself when it comes into view',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/learn/e03-08/');const box=lab(page,'beam-build');
 await expect(box.locator('[data-play]')).toHaveText('Play');await box.locator('svg').scrollIntoViewIfNeeded();await expect(box.locator('[data-play]')).toHaveText('Pause');
});
for(const topic of ['e03-01','e03-02','e03-03','e03-04','e03-05','e03-06','e03-07','e03-08','e03-09','e03-10','e03-11','e03-12','e04-01','e04-02','e04-03','e04-04','e04-05','e04-06','e04-07','e04-08','e04-09','e04-10','e04-11','e04-12','e04-13','e04-14','e05-01','e05-02','e05-03','e05-04','e05-05','e05-06','e05-07','e05-08','e05-09','e05-10','e05-11','e05-12','e06-01','e06-02','e06-03','e06-04','e06-05','e06-06','e06-07','e06-08','e06-09','e06-10','e07-01','e07-02','e07-03','e07-04','e07-05','e07-06','e07-07','e07-08','e07-09','e07-10','e08-01','e08-02','e08-03','e08-04','e08-05','e08-06','e08-07','e08-08'])
test('figures of '+topic+' fit a phone at every level',async({page})=>{
 await calm(page);await page.setViewportSize({width:375,height:800});
 for(const level of [1,2,3,4]){await page.goto('/learn/'+topic+'/#level-'+level);await page.reload();const all=page.locator('[data-lab]:visible');expect(await all.count()).toBeGreaterThan(1);
  for(const f of await all.all()){const b=(await f.boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.width).toBeLessThanOrEqual(375)}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)}
});
test('figures to play with can be read without scripts',async({browser,baseURL})=>{
 const plain=await browser.newContext({javaScriptEnabled:false,baseURL}),p=await plain.newPage();await p.goto('/learn/e03-08/');
 await expect(lab(p,'beam-cut').locator('svg')).toBeVisible();await expect(lab(p,'beam-cut').locator('[data-play]')).toBeHidden();await expect(lab(p,'beam-cut').locator('[data-say]')).not.toBeEmpty();await plain.close();
});
