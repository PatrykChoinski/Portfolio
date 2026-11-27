import {refreshGithubActivity} from './github-activity.mjs';
import {refreshVisu3dVersion} from './visu3d-version.mjs';
import {createHash} from 'node:crypto';
import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { generateCvHtml } from './cv-template.mjs';
import {seoHead,privacyPage,reportsPage,sitemap} from './site-template.mjs';
import {site,projects} from '../src/data.mjs';
import {createStaticServer} from './serve.mjs';
import {chromium} from '@playwright/test';
import {browserChannel} from './browser.mjs';
await mkdir('dist', {recursive:true});
if(!/^ca-pub-\d{16}$/.test(site.adsensePublisherId))throw new Error('Invalid AdSense publisher ID');
await writeFile('dist/ads.txt',`google.com, ${site.adsensePublisherId.replace('ca-','')}, DIRECT, f08c47fec0942fa0\n`);
await cp('index.html','dist/index.html');
await cp('hosting/.htaccess','dist/.htaccess');
await cp('src','dist/src',{recursive:true});
await cp('public','dist/public',{recursive:true});
await refreshGithubActivity();
await mkdir('dist/public/vendor',{recursive:true});
await cp('node_modules/web-vitals/dist/web-vitals.js','dist/public/vendor/web-vitals.js');
await cp('node_modules/web-vitals/LICENSE','dist/public/vendor/web-vitals-LICENSE.txt');
let html=await readFile('dist/index.html','utf8');
// A changed stylesheet receives a new URL, including in browsers with a warm cache.
for(const match of [...html.matchAll(/href="(\.\/src\/[^"?]+\.css)"/g)]){
 const revision=createHash('sha256').update(await readFile(match[1])).digest('hex').slice(0,12);
 html=html.replaceAll(`href="${match[1]}"`,`href="${match[1]}?v=${revision}"`);
}
const moduleRevision=createHash('sha256').update(await readFile('src/app.mjs')).digest('hex').slice(0,12);
html=html.replace('src="./src/app.mjs"',`src="./src/app.mjs?v=${moduleRevision}"`);
await writeFile('dist/index.html',html.replace('</head>',seoHead()+'</head>'));
await writeFile('dist/prywatnosc.html',privacyPage());
await writeFile('dist/statystyki.html',reportsPage());
await writeFile('dist/sitemap.xml',sitemap());
await writeFile('dist/robots.txt',`User-agent: *\nAllow: /Portfolio/\nSitemap: ${site.url}sitemap.xml\n`);
await mkdir('dist/public/cv',{recursive:true});
await writeFile('dist/public/cv/index.html',generateCvHtml());
await writeFile('dist/public/cv/index-en.html',generateCvHtml('en'));
await writeFile('dist/.nojekyll','');
await refreshVisu3dVersion();
// Produce readable HTML for crawlers and visitors without JavaScript.
const preview=createStaticServer('dist');
await new Promise(resolve=>preview.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({channel:browserChannel});
 const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
 await page.goto(`http://127.0.0.1:${preview.address().port}/`,{waitUntil:'networkidle'});
 await page.locator('.project-card').nth(projects.length-1).waitFor();
 if(errors.length)throw new Error('Prerender failed: '+errors.join('; '));
 html=await page.evaluate(()=>{document.querySelectorAll('.consent-panel').forEach(el=>el.remove());return '<!doctype html>\n'+document.documentElement.outerHTML;});
 await writeFile('dist/index.html',html);
}finally{if(browser)await browser.close();await new Promise(resolve=>preview.close(resolve));}
console.log('Portfolio built in dist/');
