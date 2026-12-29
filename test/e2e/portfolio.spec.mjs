import {test,expect} from '@playwright/test';
test('navigation, filters, case study and PDF download work',async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page).toHaveTitle(/Patryk Choiński/);await expect(page.locator('.project-card')).toHaveCount(7);await page.getByRole('button',{name:'Dane i SCADA',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(1);await page.getByRole('button',{name:'Szczegóły: Proces, receptury i raporty'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await page.getByRole('button',{name:'Wszystkie',exact:true}).click();await page.getByRole('searchbox').fill('Automatyczne testy');await expect(page.locator('.project-card')).toHaveCount(1);await page.getByRole('searchbox').fill('brak-wyniku');await expect(page.getByText('Brak projektów dla tego wyszukiwania.',{exact:false})).toBeVisible();const response=await page.request.get('/public/cv/Patryk-Choinski-CV.pdf');expect(response.ok()).toBeTruthy();expect((await response.body()).subarray(0,4).toString()).toBe('%PDF');expect(errors).toEqual([]);});
test('mobile layout fits viewport and links reach sections',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('link',{name:'Kompetencje',exact:true}).click();await expect(page).toHaveURL(/#kompetencje/);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.locator('#skills .skill')).toHaveCount(7);});
test('CV is accessible under a repository subpath',async({page})=>{await page.goto('/public/cv/index.html');await expect(page.getByRole('heading',{name:'Patryk Choiński',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Kompetencje techniczne'})).toBeVisible();});
test('automation comes first and all photos and application logos load',async({page})=>{
 await page.goto('/');
 await expect(page.locator('h1')).toHaveText('ProgramistaPLC, HMI, SCADA.');
 await expect(page.locator('#automatyka .application-grid')).toHaveCount(0);
 await expect(page.locator('#automatyka> .section-head h2')).toHaveText('Automatyka dla przemysłu.');
 const packaging = await page.locator('.project-card').filter({has:page.getByRole('heading',{name:'Automatyka maszyn opakowaniowych',exact:true})}).boundingBox();
 const process = await page.locator('.project-card').filter({has:page.getByRole('heading',{name:'Proces, receptury i raporty',exact:true})}).boundingBox();
 expect(process.y).toBeCloseTo(packaging.y,0);
 expect(process.x).toBeGreaterThan(packaging.x);

 await expect(page.locator('#skills .skill')).toHaveCount(7);
 const cards = page.locator('#skills figure');
 await expect(cards).toHaveCount(7);
 for (const card of await cards.all()) {
  await expect(card.locator('figcaption h3')).toHaveCount(1);
  await expect(card.locator('figcaption p')).toHaveCount(0);
  expect(await card.evaluate(element => element.querySelector('.equipment-images').getBoundingClientRect().bottom <= element.querySelector('figcaption').getBoundingClientRect().top)).toBeTruthy();
 }
 await expect(page.locator('#support-skills .tags')).toHaveCount(0);
 await expect(page.locator('#projects .project-card').first()).toContainText('Czyszczenie i diagnostyka kanałów form');
 await expect(page.locator('#projects .project-art.has-photo')).toHaveCount(6);
 await expect(page.locator('#support-skills .technology-logo')).toHaveCount(25);
 await expect(page.locator('#automatyka .work-screenshots img')).toHaveCount(0);
 await expect(page.locator('.hero-portrait')).toHaveAttribute('alt','Patryk Choiński');
 for(const image of await page.locator('img').all()){
  await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBeTruthy();
 }
 await expect(page.locator('.gallery-note')).toHaveCount(0);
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
 await expect(page.locator('.scada-caption')).toHaveCount(0);
 await page.getByRole('button',{name:'Przywróć widok'}).click();
 await expect(page.locator('.scada-series')).toHaveCount(8);
 await page.locator('.simulator-frame').scrollIntoViewIfNeeded();
 await expect(page.locator('.demo-video')).toHaveCount(0);await expect(page.locator('#dema')).not.toContainText('15-sekundowy');
 for(const link of await page.locator('.demo-links a').all()) await expect(link).toHaveCSS('background-color','rgb(255, 138, 31)');
 await expect(page.locator('#load-simulator')).toHaveCount(0);
 expect(await page.locator('#dema').evaluate(el=>el.querySelector('.simulator-frame').compareDocumentPosition(el.querySelector('.demo-links')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await expect(page.locator('.simulator-frame')).toHaveAttribute('src',/Promasz-Visu3D\/\?kiosk=1&speed=5/);
});

test('merged projects, IT databases and automation equipment remain in their intended sections',async({page})=>{await page.goto('/');await expect(page.locator('#maszyny')).toHaveCount(0);await expect(page.locator('#skills')).not.toContainText('SQL Server');await expect(page.locator('#skills')).not.toContainText('PostgreSQL');await expect(page.locator('#support-skills')).toContainText('SQL Server');await expect(page.locator('#support-skills')).toContainText('PostgreSQL');await expect(page.locator('#support-skills')).toContainText('Claude');await expect(page.locator('#support-skills')).toContainText('Codex');await expect(page.locator('#support-skills')).toContainText('Three.js');await expect(page.locator('#support-skills')).toContainText('FUXA');await expect(page.locator('#support-skills')).toContainText('Ignition');await expect(page.locator('#projects')).not.toContainText('4000');await expect(page.locator('.equipment-strip figure')).toHaveCount(7);const logos=page.locator('.protocol-logos img');
 await expect(logos).toHaveCount(5);
 const names=await logos.evaluateAll(images=>images.flatMap(img=>img.alt.split(', ')));
 expect(names).toEqual(['EtherCAT','CANopen','EtherNet/IP','Modbus TCP','Modbus RTU','OPC UA']);await expect(page.locator('#projects')).not.toContainText('Energia pod kontrolą');await expect(page.locator('#projects')).not.toContainText('Maszyna w przeglądarce');await expect(page.getByRole('heading',{name:'Ekosystem sterowania.'})).toHaveCount(0);});

test('Actions replay animates real steps and preserves the failed run outcome',async({page})=>{await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await expect(page.locator('#pipeline-result')).toContainText('powodzeniem');await page.locator('#pipeline-demo').scrollIntoViewIfNeeded();await expect(page.locator('.pipeline-steps [data-state=running]')).toHaveCount(1);await page.getByRole('button',{name:'Odtwórz Actions ▶'}).click();await expect(page.locator('.pipeline-steps [data-state=running]')).toHaveCount(1);await expect(page.locator('#pipeline-result')).toContainText('powodzeniem',{timeout:10000});await page.locator('#pipeline-run').selectOption('1');await expect(page.locator('#pipeline-result')).toContainText('Błąd kompilacji');await expect(page.locator('.pipeline-steps [data-state=skipped]')).toHaveCount(2);await expect(page.locator('.pipeline-flow [data-stage=ci]')).toHaveAttribute('data-state','failure');await expect(page.locator('.pipeline-flow [data-stage=report]')).toHaveAttribute('data-state','success');await expect(page.locator('.pipeline-source')).toHaveAttribute('href',/35979015070$/);await page.getByRole('searchbox').fill('brak-wyniku');await page.getByRole('searchbox').fill('Automatyczne testy');await expect(page.locator('#pipeline-run')).toHaveValue('0');});

test('own HMI demo runs, edits parameters with the keypad and handles alarms', async({page})=>{
 await page.goto('/');
 const hmi=page.locator('#hmi-demo');await hmi.scrollIntoViewIfNeeded();
 await expect(hmi.locator('iframe')).toHaveCount(0);
 await hmi.getByRole('button',{name:'Ustawienia'}).click();
 await hmi.locator('[data-edit="cycle"]').click();
 for(const key of ['9','9','OK'])await hmi.locator(`[data-key="${key}"]`).click();
 await expect(hmi.locator('.hmi-kp .r')).toContainText('Zakres 2 … 20');
 await hmi.locator('[data-key="C"]').click();await hmi.locator('[data-key="3"]').click();await hmi.locator('[data-key="OK"]').click();
 await expect(hmi.locator('[data-edit="cycle"]')).toHaveText('3.0');
 await hmi.getByRole('button',{name:'Główny'}).click();await hmi.getByRole('button',{name:'START'}).click();
 await expect(hmi.locator('.hmi-mode')).toHaveText('AUTOMAT');
 await expect(hmi.locator('[data-hmi="count"]')).not.toHaveText(/^0 /,{timeout:5000});
 await hmi.getByRole('button',{name:'Alarmy',exact:true}).click();await hmi.getByRole('button',{name:'Otwórz osłonę'}).click();
 await expect(hmi.locator('.hmi-mode')).toHaveText('STOP');await expect(hmi.locator('.hmi-bell i')).toHaveText('1');
 await hmi.getByRole('button',{name:'Potwierdź'}).click();await expect(hmi.locator('.hmi-bell i')).toHaveCount(0);
 await hmi.getByRole('button',{name:'Ręczne'}).click();await hmi.getByRole('button',{name:/Obrzynarka/}).click();
 await hmi.locator('[data-out="motor"]').click();await expect(hmi.locator('[data-dev="1:motor"] b')).toHaveText('50 Hz');
 await hmi.getByRole('button',{name:'Ustawienia'}).click();await hmi.locator('[data-lang="en"]').click();
 await expect(hmi.getByRole('button',{name:'Settings'})).toHaveAttribute('aria-current','true');await expect(hmi.locator('.hmi-flag')).toHaveText('EN');
});
test('conveyor respects reduced motion and all three demos stay visible',async({page})=>{
 await page.goto('/');
 const line=page.locator('.line-demo .parcels');
 await expect(line).toHaveCSS('animation-play-state','paused');
 await page.getByRole('button',{name:'Uruchom przenośnik'}).click();
 await expect(line).toHaveCSS('animation-play-state','running');
 await page.getByRole('button',{name:'Zatrzymaj przenośnik'}).click();
 await expect(line).toHaveCSS('animation-play-state','paused');
 await expect(page.locator('#skills')).not.toContainText('Robotyka');
 for(const id of ['hmi-demo','scada-demo','simulator-slot']){
  await page.locator(`.shortcuts a[href="#${id}"]`).click();
  await expect(page.locator('#'+id)).toBeInViewport();
  for(const other of ['hmi-demo','scada-demo','simulator-slot']) await expect(page.locator('#'+other)).toBeVisible();
 }
});
test('Visu3D palette applies to the page, animated panel and shortcuts', async({page})=>{
 await page.goto('/');
 await expect(page.locator('body')).toHaveCSS('background-color','rgb(10, 31, 51)');
 await expect(page.locator('.line-demo figcaption')).toHaveCSS('background-color','rgb(18, 57, 90)');
 await expect(page.locator('.hero .primary')).toHaveCSS('background-color','rgb(255, 138, 31)');
 await expect(page.locator('.shortcuts a').first()).toHaveCSS('background-color','rgb(18, 57, 90)');
});
