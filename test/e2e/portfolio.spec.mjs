import {test,expect} from '@playwright/test';
test('navigation, filters, case study and PDF download work',async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page).toHaveTitle(/Patryk Choiński/);await expect(page.locator('.project-card')).toHaveCount(7);await page.getByRole('button',{name:'Dane i SCADA',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(1);await page.getByRole('button',{name:'Szczegóły: Proces, receptury i raporty'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await page.getByRole('button',{name:'Wszystkie',exact:true}).click();await page.getByRole('searchbox').fill('Automatyczne testy');await expect(page.locator('.project-card')).toHaveCount(1);await page.getByRole('searchbox').fill('brak-wyniku');await expect(page.getByText('Brak projektów dla tego wyszukiwania.',{exact:false})).toBeVisible();const response=await page.request.get('/public/cv/Patryk-Choinski-CV.pdf');expect(response.ok()).toBeTruthy();expect((await response.body()).subarray(0,4).toString()).toBe('%PDF');expect(errors).toEqual([]);});
test('mobile layout fits viewport and links reach sections',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('link',{name:'Kompetencje',exact:true}).click();await expect(page).toHaveURL(/#kompetencje/);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.locator('#skills .skill')).toHaveCount(8);});
test('CV is accessible under a repository subpath',async({page})=>{await page.goto('/public/cv/index.html');await expect(page.getByRole('heading',{name:'Patryk Choiński',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Kompetencje techniczne'})).toBeVisible();});
test('automation comes first and all photos and application logos load',async({page})=>{
 await page.goto('/');
 await expect(page.locator('h1')).toContainText('Automatyka');
 await expect(page.locator('#automatyka .application-grid')).toHaveCount(0);
 await expect(page.locator('#automatyka> .section-head h2')).toHaveText('Automatyka dla przemysłu.');
 const packaging = await page.locator('.project-card').filter({has:page.getByRole('heading',{name:'Automatyka maszyn opakowaniowych',exact:true})}).boundingBox();
 const process = await page.locator('.project-card').filter({has:page.getByRole('heading',{name:'Proces, receptury i raporty',exact:true})}).boundingBox();
 expect(process.y).toBeCloseTo(packaging.y,0);
 expect(process.x).toBeGreaterThan(packaging.x);

 await expect(page.locator('#skills .skill')).toHaveCount(8);
 const cards = page.locator('#skills figure');
 await expect(cards).toHaveCount(8);
 for (const card of await cards.all()) {
  await expect(card.locator('figcaption h3')).toHaveCount(1);
  await expect(card.locator('figcaption p')).toHaveCount(1);
  expect(await card.evaluate(element => element.querySelector('.equipment-images').getBoundingClientRect().bottom <= element.querySelector('figcaption').getBoundingClientRect().top)).toBeTruthy();
 }
 await expect(page.locator('#support-skills .tags')).toHaveCount(0);
 await expect(page.locator('#projects .project-card').first()).toContainText('Czyszczenie i diagnostyka kanałów form');
 await expect(page.locator('#projects .project-art.has-photo')).toHaveCount(6);
 await expect(page.locator('#support-skills .technology-logo')).toHaveCount(28);
 await expect(page.locator('#automatyka .work-screenshots img')).toHaveCount(2);
 await expect(page.locator('#dema .work-screenshots')).toHaveCount(0);
 await expect(page.locator('.hero-portrait')).toHaveAttribute('alt','Patryk Choiński');
 for(const image of await page.locator('img').all()){
  await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBeTruthy();
 }
 await expect(page.locator('.gallery-note')).toContainText('Fotografie producentów');
});
test('SCADA signals, batch comparison and time cursor respond; 3D demo offers video and simulator',async({page})=>{
 await page.goto('/');
 await page.locator('#scada-demo').scrollIntoViewIfNeeded();
 await expect(page.locator('.scada-plot')).toHaveCount(4);
 await expect(page.locator('.scada-series')).toHaveCount(8);
 await page.getByLabel('Temperatura klapy',{exact:true}).check();
 await expect(page.locator('.scada-series')).toHaveCount(10);
 await page.locator('#scada-batch').selectOption('1');
 await expect(page.locator('.scada-series')).toHaveCount(5);
 await page.locator('#scada-cursor').fill('60');
 await expect(page.locator('#scada-time')).toHaveText('60 s');
 await expect(page.locator('.scada-caption')).toContainText('nie są danymi produkcyjnymi');
 await page.getByRole('button',{name:'Przywróć widok'}).click();
 await expect(page.locator('.scada-series')).toHaveCount(8);
 const video=page.locator('.demo-video');
 await video.scrollIntoViewIfNeeded();
 await expect(video.getByRole('button',{name:'Odtwórz film',exact:true})).toBeVisible();
 await expect(page.locator('.demo-links a')).toHaveCSS('background-color','rgb(194, 249, 112)');
 await expect(page.locator('#load-simulator')).toHaveCount(0);
 expect(await page.locator('#dema').evaluate(el=>el.querySelector('.demo-video').compareDocumentPosition(el.querySelector('.simulator-frame')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 expect(await page.locator('#dema').evaluate(el=>el.querySelector('.simulator-frame').compareDocumentPosition(el.querySelector('.demo-links')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await expect(page.locator('.simulator-frame')).toHaveAttribute('src','./public/apps/simulator/');
 await expect(page.frameLocator('.simulator-frame').locator('#view canvas')).toBeVisible({timeout:20000});
});

test('merged projects, IT databases and automation equipment remain in their intended sections',async({page})=>{await page.goto('/');await expect(page.locator('#maszyny')).toHaveCount(0);await expect(page.locator('#skills')).not.toContainText('SQL Server');await expect(page.locator('#skills')).not.toContainText('PostgreSQL');await expect(page.locator('#support-skills')).toContainText('SQL Server');await expect(page.locator('#support-skills')).toContainText('PostgreSQL');await expect(page.locator('#support-skills')).toContainText('Claude');await expect(page.locator('#support-skills')).toContainText('Codex');await expect(page.locator('#support-skills')).toContainText('Three.js');await expect(page.locator('#support-skills')).toContainText('FUXA');await expect(page.locator('#support-skills')).toContainText('Ignition');await expect(page.locator('#projects')).not.toContainText('4000');await expect(page.locator('.equipment-strip figure')).toHaveCount(8);await expect(page.locator('.protocol-logos img')).toHaveCount(6);await expect(page.locator('#projects')).not.toContainText('Energia pod kontrolą');await expect(page.locator('#projects')).not.toContainText('Maszyna w przeglądarce');await expect(page.getByRole('heading',{name:'Ekosystem sterowania.'})).toHaveCount(0);});

test('Actions replay animates real steps and preserves the failed run outcome',async({page})=>{await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await expect(page.locator('#pipeline-result')).toContainText('powodzeniem');await page.locator('#pipeline-demo').scrollIntoViewIfNeeded();await expect(page.locator('.pipeline-steps [data-state=running]')).toHaveCount(1);await page.getByRole('button',{name:'Odtwórz Actions ▶'}).click();await expect(page.locator('.pipeline-steps [data-state=running]')).toHaveCount(1);await expect(page.locator('#pipeline-result')).toContainText('powodzeniem',{timeout:10000});await page.locator('#pipeline-run').selectOption('1');await expect(page.locator('#pipeline-result')).toContainText('Błąd kompilacji');await expect(page.locator('.pipeline-steps [data-state=skipped]')).toHaveCount(2);await expect(page.locator('.pipeline-flow [data-stage=ci]')).toHaveAttribute('data-state','failure');await expect(page.locator('.pipeline-flow [data-stage=report]')).toHaveAttribute('data-state','success');await expect(page.locator('.pipeline-source')).toHaveAttribute('href',/35979015070$/);await page.getByRole('searchbox').fill('brak-wyniku');await page.getByRole('searchbox').fill('Automatyczne testy');await expect(page.locator('#pipeline-run')).toHaveValue('0');});
