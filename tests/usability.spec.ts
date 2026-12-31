import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [375,1280]){
 test('start and test an explanation on the first screen at '+width,async({page})=>{
  await page.setViewportSize({width,height:812});
  await page.goto('/learn/f00-01/');
  const choices=page.locator('[data-option]');
  await expect(choices.first()).toBeInViewport();
  await choices.first().click();
  await expect(page.locator('[data-response]')).toContainText('inference');
  await choices.nth(1).click();
  await page.getByRole('button',{name:'Swap sensors'}).click();
  await expect(page.locator('[data-swap-result]')).toContainText('59 °C');
  await expect(page.locator('[data-reading]')).toHaveText(['59 °C','51 °C']);
  await page.getByRole('button',{name:'Restore initial positions'}).click();
  await expect(page.locator('[data-reading]')).toHaveText(['60 °C','50 °C']);
  await expect(page.locator('[data-answer-draft]').first()).toBeVisible();
  await page.locator('[data-answer-draft]').first().fill('Which sensor moved?');
  await page.goto('/');
  await page.locator('#continue-link').click();
  await expect(page.locator('[data-answer-draft]').first()).toHaveValue('Which sensor moved?');
  await page.getByRole('link',{name:'Log a mistake'}).click();
  await expect(page.locator('#journal-lesson')).toHaveValue('F00-01');
  await expect(page.locator('#journal h2')).toBeInViewport();
 });
}
test('mobile menu, available lesson filter and full curriculum',async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto('/');
 await page.getByRole('button',{name:'Menu'}).click();await page.getByRole('link',{name:'Curriculum',exact:true}).click();
 await expect(page.locator('[data-lesson]:visible')).toHaveCount(135);
 await expect(page.locator('[data-lesson] a').first()).toBeInViewport();
 await page.locator('#planned').click();await expect(page.locator('[data-lesson]:visible')).toHaveCount(135);
 await page.locator('#available').click();await expect(page.locator('[data-lesson]:visible')).toHaveCount(135);
});
test('review one card at a time by lesson, use journal jump and progress',async({page})=>{
 await page.goto('/study/');
 const shown=page.locator('[data-recall-item]:visible');
 await expect(shown).toHaveCount(1);await page.locator('#queue-filter').selectOption('M01-02');
 await expect(shown).toContainText('What makes a relation a function?');
 await page.getByRole('button',{name:'Next',exact:true}).click();
 await expect(shown).toContainText('What distinguishes domain and range?');
 await page.getByRole('button',{name:'Previous',exact:true}).click();
 await shown.locator('summary').click();await shown.getByRole('button',{name:'Remembered'}).click();
 await expect(shown).toContainText('What distinguishes domain and range?');
 await expect(page.locator('[data-place]')).toHaveText('1 / 4');
 await page.getByRole('link',{name:'Error journal',exact:true}).click();
 await expect(page.locator('#journal h2')).toBeInViewport();
});
test('study steps keyboard access, disclosure, history and mobile accessibility',async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto('/learn/f00-03/');
 const tabs=page.locator('.step-nav');
 await tabs.getByRole('link',{name:/Core/}).press('Enter');
 await expect(page.locator('#level-2')).toBeVisible();await expect(page.locator('#lesson')).toBeHidden();
 for(const [n,step] of [[2,/Core/],[3,/GATE and BARC/],[4,/Mastery/]] as const){
  await tabs.getByRole('link',{name:step}).click();await expect(page.locator('#level-'+n)).toBeVisible();
  const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
 await page.goBack();await expect(page.locator('#level-3')).toBeVisible();
 await page.getByRole('link',{name:'Log a mistake'}).click();await expect(page.locator('#journal-lesson')).toHaveValue('F00-03');
});
test('an assumed sensor bias changes the inference while both readings stay fixed',async({page})=>{
 await page.goto('/');
 const slider=page.getByRole('slider');
 await slider.press('ArrowRight');
 await expect(page.locator('#gap')).toHaveText('9 °C warmer');
 await slider.press('End');
 await expect(page.locator('#gap')).toContainText('same temperature');
 await expect(page.locator('[data-reading]')).toHaveText(['60 °C','50 °C']);
 await slider.press('Home');
 await expect(page.locator('#gap')).toHaveText('10 °C warmer');
});
for(const width of [375,1280]){
 test('follow a relationship in the atlas and return at '+width,async({page})=>{
  await page.setViewportSize({width,height:812});
  await page.goto('/atlas/');
  const current=page.locator('[data-concept]:visible');
  await expect(current).toHaveCount(1);
  await expect(current.locator('h2')).toHaveText('Observation');
  await current.locator('summary').first().click();
  await expect(current.locator('details[open]')).toContainText('premise');
  await current.getByRole('link',{name:'Explore Inference'}).click();
  await expect(current.locator('h2')).toHaveText('Inference');
  await page.goBack();
  await expect(current.locator('h2')).toHaveText('Observation');
  if(width===375)await page.getByLabel('Explore',{exact:true}).selectOption('function.domain');
  else await page.getByRole('link',{name:'Domain',exact:true}).click();
  await expect(current.locator('h2')).toHaveText('Domain');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
 });
}
for(const width of [375,1280]){
 test('trace a mechanical prerequisite through the map at '+width,async({page})=>{
  await page.setViewportSize({width,height:812});
  await page.goto('/atlas/');
  await page.getByRole('link',{name:/Mechanical engineering map/}).click();
  const current=page.locator('[data-subject]:visible');
  await expect(current).toHaveCount(1);
  await expect(current.locator('h2')).toHaveText('Thermodynamics');
  await current.locator('summary').filter({hasText:'Controls'}).first().click();
  await expect(current.getByText(/heated tank/)).toBeVisible();
  await current.getByRole('link',{name:/Trace controls/}).click();
  await expect(current.locator('h2')).toContainText('Control');
  await page.goBack();
  await expect(current.locator('h2')).toHaveText('Thermodynamics');
  for(const node of await page.locator('[data-node]').all()){
   await node.click();
   await expect(node).toHaveAttribute('aria-current','true');
   await expect(current.locator('.local-links details').first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 });
}
