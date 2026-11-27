import {initAds} from './ads.mjs';
import {initContactLinks} from './contact-links.mjs';
import {initGithubActivity} from './github-activity.mjs';
import {initControlSystem} from './control-system.mjs';
import {initVideoExcerpt} from './video-excerpt.mjs';
import {initMachinePreviews} from './machine-previews.mjs';
import {initAnalytics} from './analytics.mjs';
import { automationOverview, portfolioScreenshots, profile, projects, skills, experience, applicationAreas, filterProjects, portrait, machines, technologyLogos, interactiveDemos, equipment, protocols, pipelineRuns } from './data.mjs';
import {initPipeline} from './pipeline-demo.mjs';
import {initScada} from './scada-demo.mjs';
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
initContactLinks();
let category = 'Wszystkie';
const categories = ['Wszystkie', ...new Set(projects.map(p=>p.category))];
const filters = document.querySelector('#filters');
filters.innerHTML = categories.map(c=>`<button type="button" aria-pressed="${c===category}" data-category="${escape(c)}">${escape(c)}</button>`).join('');
let disposePreviews=()=>{};
function render() {
 disposePreviews();
 const list = filterProjects(category, document.querySelector('#search').value);
 document.querySelector('#result-count').textContent = `Liczba projektów: ${list.length}`;
 document.querySelector('#projects').innerHTML = list.length ? list.map(p=>{const photo=machines.find(m=>m.id===p.machine);return `<article ${photo?.preview?`data-machine-video="${photo.preview.youtubeId}" data-video-start="${photo.preview.start}"`:``} class="project-card ${p.id==='plc-ci'?'pipeline-project':''}"><div class="project-art ${p.accent} ${photo?'has-photo':''}" aria-label="${escape(p.title)}">${photo?`<img src="${photo.src}" alt="${escape(photo.alt)}" loading="lazy">`:''}${photo?'':`<span class="art-diagram" aria-hidden="true">${p.id==='plc-ci'?'[ RUN ]':'∿ ∿ ∿'}</span>`}</div><div class="card-body"><p class="card-sector">${escape(p.sector)}</p><h3>${escape(p.title)}</h3><button class="project-details" data-project="${p.id}" aria-label="Szczegóły: ${escape(p.title)}">Szczegóły projektu ↗</button><p>${escape(p.description)}</p><div class="tags">${p.tags.map(t=>`<span>${escape(t)}</span>`).join('')}</div>${photo?`<p class="photo-context">${escape(photo.description)}</p>${photo.preview?`<button type="button" class="preview-toggle">Wstrzymaj podgląd</button>`:``}`:''}</div>${p.id==='plc-ci'?'<div id="pipeline-demo"></div>':''}</article>`;}).join('') : '<p class="empty">Brak projektów dla tego wyszukiwania. Spróbuj innej technologii.</p>';
 disposePreviews=initMachinePreviews(document.querySelector('#projects'));
 initPipeline(document.querySelector('#pipeline-demo'),pipelineRuns);
}
filters.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;category=button.dataset.category;filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();});
document.querySelector('#search').addEventListener('input',render);
const skillCard = skill => skill.area === 'support'
 ? `<article class="skill"><h3>${escape(skill.group)}</h3><div class="tags">${skill.items.map(item => `<span>${escape(item)}</span>`).join('')}</div></article>`
 : `<article class="skill"><h3>${escape(skill.group)}</h3><p>${escape(skill.type)}</p></article>`;
const automationSkills = document.querySelector('#skills');
automationSkills.className = 'equipment-strip equipment-competencies';
automationSkills.innerHTML = equipment.map(item => {
 const skill = skills.find(entry => entry.group === item.skillGroup);
 const images = [item, ...(item.secondary ? [item.secondary] : [])];
 return `<figure class="skill"><div class="equipment-images">${images.map(image => `<img src="${image.src}" alt="${escape(image.name)}" loading="lazy" width="600" height="600">`).join('')}</div><figcaption><h3>${escape(skill.group)}</h3><p>${escape(skill.type)}</p></figcaption></figure>`;
}).join('');
if(!document.querySelector('.support-area')) document.querySelector('#skills').insertAdjacentHTML('afterend',`<div class="support-area"><p class="eyebrow">KOMPETENCJE UZUPEŁNIAJĄCE</p><h3>IT jako wsparcie automatyki.</h3><p class="support-intro">Wizualizacja, integracje i automatyczne testy pomagają mi rozwijać aplikacje przemysłowe.</p><div id="support-skills" class="skills-grid">${skills.filter(s=>s.area==='support').map(skillCard).join('')}</div></div>`);
const dialog=document.querySelector('#project-dialog');
dialog.setAttribute('aria-label','Szczegóły projektu');
document.querySelector('#projects').addEventListener('click',e=>{const button=e.target.closest('[data-project]');if(!button)return;const p=projects.find(p=>p.id===button.dataset.project);document.querySelector('#project-detail').innerHTML=`<p class="eyebrow">${escape(p.category)}</p><h2>${escape(p.title)}</h2><p>${escape(p.sector)}</p><h3>Wyzwanie</h3><p>${escape(p.challenge)}</p><h3>Rozwiązanie</h3><p>${escape(p.solution)}</p>${p.url?`<a class="text-link" href="${p.url}" target="_blank" rel="noopener noreferrer">Repozytorium projektu ↗</a>`:''}`;dialog.showModal();});
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.querySelector('#year').textContent=new Date().getFullYear();
const heroMachine=document.querySelector('.hero .machine');
heroMachine.classList.add('portrait-hero');
heroMachine.removeAttribute('role');
heroMachine.removeAttribute('aria-label');
heroMachine.innerHTML=`<img class="hero-portrait" src="${portrait.src}" alt="${escape(portrait.alt)}" width="460" height="460" fetchpriority="high"><div class="portrait-caption"><div><strong>${profile.name}</strong><span>Field Application Engineer</span></div><span class="live">PLC × HMI × MOTION</span></div>`;
const logoCard=logo=>`<div class="technology-logo"><img src="${logo.src}" alt="" width="36" height="36" loading="lazy"><span>${logo.name}</span></div>`;
if(!document.querySelector('.automation-logos')) document.querySelector('#kompetencje .section-head').insertAdjacentHTML('afterend',`<div class="technology-logos automation-logos" aria-label="Oprogramowanie automatyki">${technologyLogos.filter(l=>l.area==='automation').map(logoCard).join('')}</div>`);
if(!document.querySelector('.support-logos')) document.querySelector('.support-area').insertAdjacentHTML('beforeend',`<div class="technology-logos support-logos" aria-label="Narzędzia uzupełniające">${technologyLogos.filter(l=>l.area!=='automation').map(logoCard).join('')}</div>`);
if(!document.querySelector('#automatyka')) document.querySelector('#kompetencje').insertAdjacentHTML('beforebegin',`<section id="automatyka" class="section application-areas"><div class="section-head"><div><p class="eyebrow">GŁÓWNY OBSZAR PRACY</p><h2>Aplikacje dla przemysłu.</h2></div><p>PLC, HMI, motion, napędy i pneumatyka.<br>Doświadczenie w różnych typach maszyn.</p></div><div class="application-grid">${applicationAreas.map((area,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span><h3>${area}</h3></div>`).join('')}</div></section>`);
if(!document.querySelector('.experience-section')) document.querySelector('#cv').insertAdjacentHTML('beforebegin',`<section class="section experience-section"><div class="section-head"><div><p class="eyebrow">DOŚWIADCZENIE</p><h2>Praktyka inżynierska.</h2></div></div><div class="experience-grid">${experience.map(e=>`<article class="experience-item"><small>${escape(e.period)}</small><h3>${escape(e.role)}</h3><p class="card-sector">${escape(e.company)}</p><p>${escape(e.description)}</p></article>`).join('')}</div></section>`);
render();
if(!document.querySelector('#dema')) document.querySelector('#projekty').insertAdjacentHTML('beforebegin',`<section id="dema" class="section demo-section"><div class="section-head"><div><p class="eyebrow">APLIKACJE W DZIAŁANIU</p><h2>${interactiveDemos.visu.title}</h2></div><p>${interactiveDemos.visu.description}</p></div><div class="demo-video" aria-label="Ruch maszyny w 3D"><button type="button">Odtwórz film</button></div><div id="simulator-slot"><iframe class="simulator-frame" src="${interactiveDemos.visu.url}" title="Interaktywny symulator Visu3D" loading="eager" allow="fullscreen" referrerpolicy="no-referrer"></iframe></div><div class="demo-links"><a class="text-link" href="${interactiveDemos.visu.url}" target="_blank" rel="noopener noreferrer">Otwórz aplikację w nowej karcie ↗</a></div><div class="section-head"><div><p class="eyebrow">SCADA / DANE PROCESOWE</p><h2>${interactiveDemos.scada.title}</h2></div></div><p class="scada-intro">${interactiveDemos.scada.description}</p><div id="scada-demo"></div></section>`);
initVideoExcerpt(document.querySelector('.demo-video'),interactiveDemos.visu);
initScada(document.querySelector('#scada-demo'));
if(!document.querySelector('.work-screenshots')) document.querySelector('#skills').insertAdjacentHTML('afterend',`<div class="work-screenshots">${portfolioScreenshots.map(item=>`<figure><a href="${item.src}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz pełny zrzut: ${escape(item.title)}"><img src="${item.src}" alt="${escape(item.alt)}" loading="lazy" width="1620" height="970"></a><figcaption><h3>${escape(item.title)}</h3><p>${escape(item.caption)}</p></figcaption></figure>`).join('')}</div>`);

if(!document.querySelector('.gallery-note')) document.querySelector('#projects').insertAdjacentHTML('afterend','<p class="gallery-note">Fotografie producentów oraz filmy poglądowe pokazują typy maszyn i paneli. Podgląd: 1 sekunda zdjęcia i 15 sekund wyciszonego filmu z YouTube. Filmy pokazują pracę urządzeń; autorstwo opisanych aplikacji dotyczy programowania sterowania. Logotypy technologii należą do ich właścicieli.</p>');

if(!document.querySelector('.protocol-logos')) document.querySelector('#automatyka').insertAdjacentHTML('beforeend',`<div class="protocol-header"><p class="eyebrow">KOMUNIKACJA PRZEMYSŁOWA</p></div><div class="protocol-logos technology-logos">${protocols.map(p=>`<div class="technology-logo" title="${p.use}"><img src="${p.src}" alt="${p.name}" loading="lazy" width="36" height="36"><span>${p.name}${p.variant?` ${p.variant}`:''}</span></div>`).join('')}</div>`);

initControlSystem();
const automation = document.querySelector('#automatyka');
automation.querySelector('.section-head h2').textContent = automationOverview.title;
automation.querySelector('.section-head .eyebrow')?.remove();
automation.querySelector('.section-head>p').textContent = automationOverview.description;
automation.querySelector('.application-grid')?.remove();
const competencies = document.querySelector('#kompetencje');
if (competencies.tagName === 'SECTION') {
 const support = competencies.querySelector('.support-area');
 const itSection = document.createElement('section');
 itSection.id = 'it';
 itSection.className = 'section';
 itSection.append(support);
 automation.after(itSection);
 competencies.querySelector('.section-head').remove();
 const compactSkills = document.createElement('div');
 compactSkills.id = 'kompetencje';
 compactSkills.className = 'automation-competencies';
 compactSkills.append(...competencies.children);
 automation.append(compactSkills);
 competencies.remove();
}
const automationLogos = document.querySelector('.automation-logos');
automation.querySelector('.section-head').after(automationLogos);
automationLogos.after(document.querySelector('#kompetencje'));
const screenshots = document.querySelector('.work-screenshots');
if (screenshots) automation.append(screenshots);
document.querySelector('.support-area .support-intro')?.remove();
document.querySelector('.support-area .eyebrow')?.remove();
await initGithubActivity();
document.querySelectorAll('a[href="https://github.com/PatrykChoinski"]:not(.header-contacts a)').forEach(link=>link.classList.add('github-cta'));
initAnalytics();

initAds();
