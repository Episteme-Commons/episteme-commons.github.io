import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home, pilot reader, and return to last lesson',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toContainText('Observation and inference');
 await page.getByRole('link',{name:/Start the first lesson/}).click();
 await expect(page.getByRole('heading',{level:1})).toHaveText('Observation and inference');
 await expect(page.getByText('Lesson preview',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Interview',exact:true}).click();
 await page.locator('a[rel="next"]').click();
 await expect(page.getByRole('heading',{level:1})).toContainText('Measurement');
 await page.getByRole('link',{name:'Episteme Commons home'}).click();
 await expect(page.getByRole('link',{name:/Continue lesson/})).toHaveAttribute('href',/learn\/f00-02\/$/);
 await expect(page.locator('h1')).toContainText('Measurement');
});
test('curriculum lists exactly 135 slots and filters without fake pages',async({page})=>{
 await page.goto('/curriculum/');
 await expect(page.locator('[data-lesson]')).toHaveCount(135);
 await expect(page.locator('[data-lesson] a')).toHaveCount(32);
 await page.getByRole('searchbox').fill('entropy');
 await expect(page.locator('#result-count')).toHaveText('1 lesson');
 await expect(page.getByText('Entropy',{exact:true})).toBeVisible();
 await page.getByRole('searchbox').fill('xyzxyz');
 await expect(page.getByText('No matching lessons. Try another term.')).toBeVisible();
});
test('atlas search and relationship disclosure',async({page})=>{
 await page.goto('/atlas/');
 await expect(page.locator('[data-concept]')).toHaveCount(129);
 await page.getByRole('searchbox').fill('dimension.base');
 await expect(page.locator('#atlas-count')).toHaveText('1 concept');
 const card=page.locator('[id="dimension.base"]');
 await expect(card).toBeVisible();
 await card.locator('summary').first().click();
 await expect(card.locator('details[open]')).toHaveCount(1);
 await expect(card.locator('details[open]')).toContainText('Conditions and limits:');
});
test('theme persists and keyboard skip works',async({page})=>{
 await page.goto('/');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Skip to main content'})).toBeFocused();
 await page.getByRole('button',{name:'Dark theme'}).focus();
 await page.keyboard.press('Space');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();
 await expect(page.getByRole('button',{name:'Dark theme'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Dark theme'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('math includes MathML',async({page})=>{
 await page.goto('/learn/f00-03/');
 expect(await page.locator('.katex math').count()).toBeGreaterThan(1);
 await expect(page.getByRole('heading',{name:'Explanation & worked example'})).toBeVisible();
});
for(const theme of ['light','dark'] as const){
 for(const path of ['/','/curriculum/','/learn/f00-03/','/learn/f00-01/','/atlas/','/references/']){
  test(`axe ${theme} ${path}`,async({page})=>{
   await page.addInitScript(theme=>localStorage.setItem('episteme.theme',theme),theme);
   await page.goto(path);
   await page.evaluate(()=>document.fonts.ready);
   const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   expect(report.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  });
 }
}
for(const width of [375,768,1440]){
 test(`viewport ${width}px has no horizontal page overflow`,async({page})=>{
  await page.setViewportSize({width,height:900});
  for(const path of ['/','/curriculum/','/learn/f00-03/','/learn/f00-01/','/atlas/','/references/']){
   await page.goto(path);await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),path).toBeTruthy();
  }
  if(width===375){await page.goto('/learn/f00-01/');await expect(page.locator('#reader-nav')).not.toHaveAttribute('open','');await page.locator('#reader-nav summary').click();await expect(page.getByRole('navigation',{name:'Pilot lesson navigation'})).toBeVisible()}
 });
}
