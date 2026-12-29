import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const path='/learn/f00-03/';
test('check requires a prediction, then compares signed exponents and resets',async({page})=>{
 await page.goto(path);
 const lab=page.locator('[data-dimension-lab]');
 await expect(lab.getByRole('heading',{name:'Build and check an equation'})).toBeVisible();
 await expect(lab.locator('[data-result]')).toBeHidden();
 await lab.getByRole('button',{name:'Check dimensions'}).click();
 await expect(lab.locator('[data-result]')).toBeHidden();
 await lab.getByLabel('Candidate right-hand side').selectOption('1');
 await lab.getByLabel('Your prediction').selectOption('inconsistent');
 await lab.getByRole('button',{name:'Check dimensions'}).click();
 await expect(lab.getByRole('status')).toContainText('Prediction correct. Dimensions do not match');
 await expect(lab.locator('tbody tr').nth(1)).toContainText('RHS term 1');
 await expect(lab.locator('tbody .mismatch')).toHaveCount(1);
 await expect(lab.locator('tbody .mismatch')).toHaveText('-1');
 await lab.getByRole('button',{name:'Reset case'}).click();
 await expect(lab.locator('[data-result]')).toBeHidden();
 await expect(lab.getByLabel('Your prediction')).toHaveValue('');
 await expect(lab.getByLabel('Candidate right-hand side')).toHaveValue('0');
});
test('incompatible sum, matching alternatives, and dimension-one control example',async({page})=>{
 await page.goto(path);
 const lab=page.locator('[data-dimension-lab]');
 const choose=async(c:string,o:string,p:string)=>{
   await lab.getByLabel('Engineering case').selectOption(c);
   await lab.getByLabel('Candidate right-hand side').selectOption(o);
   await expect(lab.locator('[data-result]')).toBeHidden();
   await lab.getByLabel('Your prediction').selectOption(p);
   await lab.getByRole('button',{name:'Check dimensions'}).click();
 };
 await choose('pressure','0','consistent');
 await expect(lab.getByRole('status')).toContainText('Reconsider your prediction. The added terms have incompatible dimensions.');
 await expect(lab.locator('tbody tr')).toHaveCount(3);
 await choose('pressure','1','consistent');
 await expect(lab.getByRole('status')).toContainText('Prediction correct. Dimensionally consistent.');
 await expect(lab.locator('tbody .mismatch')).toHaveCount(0);
 await choose('energy','1','consistent');
 await expect(lab.locator('[data-explanation]')).toContainText('twice the classical kinetic energy');
 await choose('control','2','consistent');
 await expect(lab.locator('tbody tr').last().locator('td')).toHaveText(['0','0','0','0']);
 await expect(lab.locator('[data-explanation]')).toContainText('stability is a separate question');
});
test('no JavaScript paper alternative is usable and full assessment exists',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,baseURL:'http://127.0.0.1:4173'});
 const page=await context.newPage();await page.goto(path);
 const lab=page.locator('[data-dimension-lab]');
 await expect(lab.locator('[data-lab-form]')).toBeHidden();
 await lab.getByText('Paper-and-pencil alternative (works without JavaScript)',{exact:true}).click();
 await lab.locator('.manual').getByText('Mechanics · force',{exact:true}).click();
 await lab.getByText('F = m × a — reveal check',{exact:true}).click();
 const revealed=lab.locator('.manual-case details[open] p');
 await expect(revealed).toBeVisible();
 await expect(revealed).toContainText('Target: M L T^-2. Right-hand term: M L T^-2. Consistent.');
 await expect(page.locator('[data-exercise]')).toHaveCount(3);
 await expect(page.locator('[data-recall]')).toHaveCount(5);
 await context.close();
});
for(const theme of ['light','dark']){
 test('revealed ledger at mobile width passes axe '+theme,async({page})=>{
   await page.setViewportSize({width:375,height:900});
   await page.addInitScript(theme=>localStorage.setItem('episteme.theme',theme),theme);
   await page.goto(path);
   await page.getByLabel('Engineering case').selectOption('pressure');
   await page.getByLabel('Your prediction').selectOption('inconsistent');
   await page.getByRole('button',{name:'Check dimensions'}).click();
   await expect(page.locator('[data-verdict]')).toBeFocused();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
   const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   expect(report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 });
}
