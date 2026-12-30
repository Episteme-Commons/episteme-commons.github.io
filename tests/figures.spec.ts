import {test,expect} from '@playwright/test';
const figures=[
 ['m01-03','2','3','The area is 9 times, and the volume 27 times.'],
 ['m01-04','0','2','So t = 5 s.'],
 ['m01-05','4','2','A never catches B'],
 ['m01-06','-3','0','about the length of a long step']
];
for(const [id,start,value,caption] of figures)test('figure in '+id+' responds to its slider and works without scripts',async({page,browser,baseURL})=>{
 await page.goto('/learn/'+id+'/');
 const box=page.locator('[data-explore]'),slider=box.getByRole('slider');
 await expect(slider).toHaveValue(start);const before=await box.locator('svg').innerHTML();
 await slider.fill(value);await expect(box.locator('figcaption')).toContainText(caption);
 expect(await box.locator('svg').innerHTML()).not.toBe(before);
 const plain=await browser.newContext({javaScriptEnabled:false,baseURL});const p=await plain.newPage();
 await p.goto('/learn/'+id+'/');await expect(p.locator('[data-explore] svg')).toBeVisible();
 await expect(p.locator('[data-explore] input')).toBeHidden();await expect(p.locator('[data-explore] figcaption')).not.toBeEmpty();
 await plain.close();
});
