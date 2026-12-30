import {test,expect} from '@playwright/test';
const figures=[
 ['m01-03','2','3','The area is 9 times, and the volume 27 times.'],
 ['m01-04','0','2','So t = 5 s.'],
 ['m01-05','4','2','A never catches B'],
 ['m01-06','-3','0','about the length of a long step'],
 ['m01-07','1','3','12.5% is left'],
 ['m01-08','3','4','The gap to 2 is 0.125'],
 ['m03-01','0','3','0.01 away from 4'],
 ['m03-02','0','4','the slope approaches 2'],
 ['m03-03','1','2','128 cm³'],
 ['m02-01','2','3','27 small cubes'],
 ['m02-02','30','45','the tangent is 1'],
 ['m02-04','60','120','as large as one of the forces'],
 ['m03-04','2','6','64 strips add up to 8.79'],
 ['m03-05','2','3','its highest value, 9 m'],
 ['m02-05','60','90','does no work'],
 ['m02-06','50','90','the full 0.3 m'],
 ['p02-01','1','2','still −10 m/s²'],
 ['p02-02','2','-10','the scale shows nothing'],
 ['e03-01','0','4','the three forces cancel'],
 ['p02-08','3','10','is doubled'],
 ['e03-02','1','4','must now pull down with 200 N'],
 ['e03-04','40','120','36 times as large'],
 ['e03-06','1','5','The bar has yielded'],
 ['e03-03','120','300','Friction drops to'],
 ['e03-07','30','80','The wall prevents 0.36 mm'],
 ['e03-08','1','2','FL/4 = 400 N·m'],
 ['e03-10','20','60','times the torque of the solid shaft'],
 ['m03-08','4','10','37% of the difference'],
 ['e03-09','3','4','The sag is too large'],
 ['e03-11','0','22.5','This is a principal plane'],
 ['e03-12','50','5','Very many boundaries'],
 ['p02-03','2','5','The lowest point'],
 ['p02-04','0.5','1','An elastic collision'],
 ['p02-05','1','0.2','times as fast as'],
 ['e03-05','105','180','twice as fast as the centre'],
 ['e04-01','30','50','Two equal halves'],
 ['e04-02','0','-250','absolute zero'],
 ['e04-03','0.2','1.5','Boiling'],
 ['e04-04','1','0','This is the largest area'],
 ['e04-05','50','0','Both start with 1 kg'],
 ['e04-06','20','40','Much air, but only warm'],
 ['e04-07','900','600','gives only half'],
 ['e04-08','400','300','counts twice as much'],
 ['e04-09','85','100','The perfect turbine'],
 ['e04-10','60','20','This is the dead state'],
 ['e04-11','6','16','a quarter of the outlet flow is water'],
 ['e04-12','10','40','the area gets thinner'],
 ['e04-13','-20','10','as in an air conditioner'],
 ['e04-14','26','12','Below the dew point'],
 ['m03-06','-3','0','not the summit'],
 ['m03-07','30','90','turns like a solid wheel'],
 ['e05-01','0.5','0.1','the friction is large'],
 ['e05-02','1','6','the pressure is almost even'],
 ['e05-03','0.3','1','with 8 times g'],
 ['e05-04','40','30','four times the speed'],
 ['e05-05','60','180','twice as large as on a flat plate'],
 ['e05-06','40','30','the whole gauge pressure is used up'],
 ['e05-07','3','10','the density of the air begins to change'],
 ['e05-08','1000','5000','Eddies tear the dye apart'],
 ['e05-09','80','60','works mostly against friction'],
 ['e05-10','6','18','the flow has left the upper side'],
 ['e05-11','80','40','the room no longer matters'],
 ['e05-12','90','100','both curves meet at 10 l/s and 30 m']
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
