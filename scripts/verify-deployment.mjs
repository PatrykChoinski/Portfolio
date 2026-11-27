import {chromium,expect} from '@playwright/test';
import {browserChannel} from './browser.mjs';
const target=new URL(process.argv[2]||'https://patrykchoinski.eu/');
const app=new URL('src/app.mjs',target);
let moduleError;
for (let attempt = 1; attempt <= 3; attempt++) {
 try {
  const response = await fetch(app, {
   headers: {'User-Agent':'PortfolioDeploymentCheck/1.0', 'Cache-Control':'no-cache'},
   signal: AbortSignal.timeout(15000)
  });
  const type = response.headers.get('content-type') || 'missing';
  if (!response.ok || !/(?:text|application)\/javascript/i.test(type)) {
   throw new Error(`Module response for ${app}: HTTP ${response.status}, Content-Type ${type}`);
  }
  moduleError = undefined;
  break;
 } catch (error) {
  moduleError = error;
  console.warn(`Module verification attempt ${attempt}: ${error.message}`);
  if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 3000));
 }
}
if (moduleError) throw moduleError;
if(process.argv.includes('--mime-only')){console.log('Published JavaScript MIME type verified.');}
else {
const browser=await chromium.launch({channel:browserChannel});
try{
 const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(target.href,{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Dane i SCADA',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(1);
 await page.getByRole('button',{name:'Szczegóły: Proces, receptury i raporty'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Wszystkie',exact:true}).click();await expect(page.locator('.project-card')).toHaveCount(7);
 await page.locator('[data-device="inverter-1"]').click();await expect(page.locator('#control-detail')).toContainText('Falownik 1');
 await expect(page.locator('.scada-series')).toHaveCount(8);await page.locator('#scada-batch').selectOption('1');await expect(page.locator('.scada-series')).toHaveCount(4);
 await page.locator('.simulator-frame').scrollIntoViewIfNeeded();await expect(page.locator('.simulator-frame')).toBeVisible();
 await expect(page.frameLocator('.simulator-frame').locator('#view canvas')).toBeVisible({timeout:20000});
 await expect(page.locator('.demo-video button')).toBeVisible();await page.locator('.demo-video button').click();await expect(page.locator('.demo-video iframe')).toHaveAttribute('src',/youtube-nocookie\.com/,{timeout:20000});
 for(const name of ['Patryk-Choinski-CV.pdf','Patryk-Choinski-CV-EN.pdf']){const pdf=await page.request.get(new URL('public/cv/'+name,target).href);if(!pdf.ok()||(await pdf.body()).subarray(0,4).toString()!=='%PDF')throw new Error('CV download failed: '+name);}
 if(errors.length)throw new Error(errors.join('\n'));
 console.log('Published site verified: modules, project filters, details, control diagram, SCADA, simulator, video embed and both CVs.');
}finally{await browser.close();}

}
