import {conveyor, initConveyor} from './conveyor.mjs';
import {initAds} from './ads.mjs';
import {initContactLinks} from './contact-links.mjs';
import {initGithubActivity} from './github-activity.mjs';
import {initControlSystem} from './control-system.mjs';
import {initMachinePreviews} from './machine-previews.mjs';
import {initAnalytics} from './analytics.mjs';
import { landing, softwareGroups, automationOverview, profile, projects, skills, experience, applicationAreas, filterProjects, portrait, machines, technologyLogos, interactiveDemos, equipment, protocols, pipelineRuns, aiWorkflow } from './data.mjs';
import {initPipeline} from './pipeline-demo.mjs';
import {initScada} from './scada-demo.mjs';
import {initHmi} from './hmi-demo.mjs';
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
const automationSkills = document.querySelector('#skills');
automationSkills.className = 'equipment-strip equipment-competencies';
automationSkills.innerHTML = equipment.map(item => {
 const skill = skills.find(entry => entry.group === item.skillGroup);
 const images = [item, ...(item.secondary ? [item.secondary] : [])];
 return `<figure class="skill"><div class="equipment-images">${images.map(image => `<img src="${image.src}" alt="${escape(image.name)}" loading="lazy" width="600" height="600">`).join('')}</div><figcaption><h3>${escape(skill.group)}</h3></figcaption></figure>`;
}).join('');
if(!document.querySelector('.support-area')) document.querySelector('#skills').insertAdjacentHTML('afterend','<div class="support-area"><h3>Oprogramowanie i IT dla automatyki.</h3><div id="support-skills" class="software-groups"></div></div>');
const dialog=document.querySelector('#project-dialog');
dialog.setAttribute('aria-label','Szczegóły projektu');
document.querySelector('#projects').addEventListener('click',e=>{const button=e.target.closest('[data-project]');if(!button)return;const p=projects.find(p=>p.id===button.dataset.project);document.querySelector('#project-detail').innerHTML=`<p class="eyebrow">${escape(p.category)}</p><h2>${escape(p.title)}</h2><p>${escape(p.sector)}</p><h3>Wyzwanie</h3><p>${escape(p.challenge)}</p><h3>Rozwiązanie</h3><p>${escape(p.solution)}</p>${p.url?`<a class="text-link" href="${p.url}" target="_blank" rel="noopener noreferrer">Repozytorium projektu ↗</a>`:''}`;dialog.showModal();});
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.querySelector('#year').textContent=new Date().getFullYear();

const icons = [
 'M12 2 2 7.5v10L12 23l10-5.5v-10ZM2 7.5 12 13l10-5.5M12 13v10M7 5l10 5.5',
 'M2 4h20v14H2zM8 22h8m-4-4v4M6 8h4v6H6zm8 1h4m-4 4h4',
 'M2 19h20M3 15l5-6 5 4 8-10M16 3h5v5'
];
document.querySelector('#start').innerHTML = `
  <div class="hero-copy">
    <p class="eyebrow">${landing.role}</p>
    <h1>${landing.heading[0]}<br>${landing.heading[1]}<span>.</span></h1>
    <p class="intro">${landing.intro}</p>
    <div class="actions">
      <a class="button primary" href="#projekty">${landing.projects}<span>↘</span></a>
      <a class="button secondary" href="#o-mnie">${landing.about}<span>↓</span></a>
    </div>
  </div>
  ${conveyor(landing)}
  <div class="shortcuts">
    <h2 class="eyebrow">${landing.demos}</h2>
    ${landing.links.map(([id,title,description],i)=>`<a href="#${id}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>
      <div><strong>${title}</strong><small>${description}</small></div><span aria-hidden="true">↘</span>
    </a>`).join('')}
  </div>`;
initConveyor(landing);
document.querySelector('#projekty h2').textContent = landing.projectTitle;
document.querySelector('#cv h2').textContent = landing.cvTitle;
document.querySelector('#o-mnie h2').textContent = landing.aboutTitle;
document.querySelector('#o-mnie p').textContent = landing.bio;
if (!document.querySelector('.hero-portrait')) {
  document.querySelector('#o-mnie > div').insertAdjacentHTML('beforeend', `
    <figure class="author">
      <img class="hero-portrait" src="${portrait.src}" alt="${escape(portrait.alt)}" width="160" height="160" loading="lazy">
      <figcaption class="portrait-caption">${profile.name}</figcaption>
    </figure>`);
}
const logoCard=logo=>`<div class="technology-logo"><img src="${logo.src}" alt="" width="36" height="36" loading="lazy"><span>${logo.name}</span></div>`;
const softwareRoot = document.querySelector('#support-skills');
softwareRoot.className = 'software-groups';
softwareRoot.innerHTML = softwareGroups.map(group => `<div class="software-group"><h4>${escape(group.title)}</h4><div class="software-logos">${group.items.map(name => logoCard(technologyLogos.find(logo => logo.name === name))).join('')}</div></div>`).join('');
document.querySelector('.support-logos')?.remove();
document.querySelector('.support-area>h3').textContent = landing.tools;
if(!document.querySelector('#automatyka')) document.querySelector('#kompetencje').insertAdjacentHTML('beforebegin',`<section id="automatyka" class="section application-areas"><div class="section-head"><div><p class="eyebrow">GŁÓWNY OBSZAR PRACY</p><h2>Aplikacje dla przemysłu.</h2></div><p>PLC, HMI, motion, napędy i pneumatyka.<br>Doświadczenie w różnych typach maszyn.</p></div><div class="application-grid">${applicationAreas.map((area,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span><h3>${area}</h3></div>`).join('')}</div></section>`);
const aiIcons={"doc": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>", "tree": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"4\"/><rect x=\"3\" y=\"17\" width=\"6\" height=\"4\"/><rect x=\"15\" y=\"17\" width=\"6\" height=\"4\"/><path d=\"M12 7v5M6 17v-5h12v5\"/>", "bot": "<rect x=\"5\" y=\"8\" width=\"14\" height=\"11\" rx=\"2\"/><path d=\"M12 4v4M9 13h.01M15 13h.01M9 16h6\"/>", "board": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"1\"/><path d=\"M9 4v16M15 4v16M5 8h2M11 8h2M11 11h2M17 8h2\"/>", "screen": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"1\"/><path d=\"M8 20h8M12 16v4M7 8h4v4H7zM14 8h3M14 11h3\"/>", "chip": "<rect x=\"7\" y=\"7\" width=\"10\" height=\"10\"/><path d=\"M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4\"/>", "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12l3 3 5-6\"/>", "flow": "<rect x=\"3\" y=\"4\" width=\"6\" height=\"5\"/><rect x=\"15\" y=\"15\" width=\"6\" height=\"5\"/><path d=\"M6 9v8h9\"/>", "chart": "<path d=\"M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6\"/>"};const aiIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${aiIcons[k]}</svg>`;
if(!document.querySelector('#praca-z-ai')) document.querySelector('#o-mnie').insertAdjacentHTML('beforebegin',`<section id="praca-z-ai" class="section ai-workflow"><div class="section-head"><div><h2>${aiWorkflow.title}</h2></div></div><div class="ai-diagram"><ol class="ai-steps">${aiWorkflow.steps.map(x=>`<li data-step="${x.id}">${aiIcon(x.icon)}<strong>${x.label}</strong><span>${x.tag}</span></li>`).join('')}</ol><div class="ai-loop" aria-label="Pętla"><span>↺ ${aiWorkflow.loop}</span></div></div><div class="ai-extras"><div class="ai-kanban" aria-label="Kanban">${aiWorkflow.kanban.map(c=>`<div><b>${c.label}</b>${Array.from({length:c.agents},()=>`<i>${aiIcon('bot')}</i>`).join('')}<em></em></div>`).join('')}</div><ul class="ai-outputs">${aiWorkflow.outputs.map(o=>`<li>${aiIcon(o.icon)}<span>${o.label}</span></li>`).join('')}</ul></div></section>`);
if(!document.querySelector('.experience-section')) document.querySelector('#cv').insertAdjacentHTML('beforebegin',`<section class="section experience-section"><div class="section-head"><div><h2>${landing.career}</h2></div></div><div class="experience-grid">${experience.map((e,i)=>`<article class="experience-item"><small>${escape(e.period)}</small><h3>${escape(e.role)}</h3><p class="card-sector">${escape(e.company)}</p><p>${escape(landing.roles[i])}</p></article>`).join('')}</div></section>`);
render();
if(!document.querySelector('#dema')) document.querySelector('#projekty').insertAdjacentHTML('beforebegin',`<section id="dema" class="section demo-section">
  <div class="demo-head">
    <h2>${interactiveDemos.visu.title}</h2>
    <div class="demo-switch">
      ${landing.links.map(([id,label])=>`<a href="#${id}" aria-controls="${id}">${label}</a>`).join('')}
    </div>
  </div>
  <div id="simulator-slot"><iframe class="simulator-frame" src="${interactiveDemos.visu.url}" title="Interaktywny symulator Visu3D" loading="lazy" allow="fullscreen" allowfullscreen referrerpolicy="no-referrer"></iframe><div class="demo-links"><a class="text-link" href="${interactiveDemos.visu.url}" target="_blank" rel="noopener noreferrer">Otwórz aplikację w nowej karcie ↗</a></div></div>
  <div id="hmi-demo"></div>
  <div id="scada-demo"></div>
</section>`);

const demos = document.querySelector('#dema');
function selectDemo(initial = false) {
  const id = location.hash.slice(1);
  const target = landing.links.find(([key])=>key===id);
  if (!initial && !target && id !== 'dema') return;
  const active = target?.[0] ?? landing.links[0][0];
  const titles = {
    'simulator-slot': interactiveDemos.visu.title,
    'hmi-demo': interactiveDemos.hmi.title,
    'scada-demo': interactiveDemos.scada.title
  };
  demos.querySelector('h2').textContent = titles[active];
  for (const link of demos.querySelectorAll('.demo-switch a')) {
    const panel = document.getElementById(link.getAttribute('aria-controls'));
    panel.hidden = panel.id !== active;
    link.setAttribute('aria-current',String(!panel.hidden));
  }
  if (target) demos.scrollIntoView({behavior:'instant'});
}
selectDemo(true);
window.addEventListener('hashchange',()=>selectDemo());
document.querySelectorAll('.shortcuts a,.demo-switch a').forEach(link=>{
  link.addEventListener('click',event=>{
    if (location.hash === link.hash) {
      event.preventDefault();
      selectDemo();
    }
  });
});
fetch('./public/visu3d-version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(!v?.sha)return;const url=`${interactiveDemos.visu.url}&v=${v.sha.slice(0,7)}`;document.querySelectorAll('.simulator-frame').forEach(f=>f.src=url);document.querySelectorAll(`.demo-links a[href^="${interactiveDemos.visu.url.split('?')[0]}"]`).forEach(a=>a.href=url);}).catch(()=>{});
initScada(document.querySelector('#scada-demo'));
initHmi(document.querySelector('#hmi-demo'));
// Symulator 3D: elipsa (tempo z ?speed=5) startuje, gdy ramka jest w widoku; po przeładowaniu ramki - ponownie
const simFrame=document.querySelector('.simulator-frame');
if(simFrame){let inView=false;const play=()=>{if(inView)simFrame.contentWindow?.postMessage('visu3d:play','*');};
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;play();},{threshold:.5}).observe(simFrame);
 simFrame.addEventListener('load',()=>setTimeout(play,1500));}


if(!document.querySelector('.protocol-logos')) document.querySelector('.support-area').insertAdjacentHTML('beforeend',`<div class="protocol-header"><p class="eyebrow">KOMUNIKACJA PRZEMYSŁOWA</p></div><div class="protocol-logos">${Object.values(protocols.reduce((g,p)=>((g[p.src]??={...p,names:[]}).names.push(p.name),g),{})).map(p=>`<img src="${p.src}" alt="${p.names.join(', ')}" title="${p.names.join(' · ')}" loading="lazy" height="72">`).join('')}</div>`);

initControlSystem();
const automation = document.querySelector('#automatyka');
automation.querySelector('.section-head h2').textContent = automationOverview.title;
automation.querySelector('.section-head .eyebrow')?.remove();
automation.querySelector('.section-head>p')?.remove();
automation.querySelector('.application-grid')?.remove();
const competencies = document.querySelector('#kompetencje');
if (competencies.tagName === 'SECTION') {
 const support = competencies.querySelector('.support-area');
 const itSection = document.createElement('section');
 itSection.id = 'it';
 itSection.className = 'section';
 itSection.append(support);
 automation.after(itSection);
 const aboutSection = document.querySelector('#o-mnie');
 if (aboutSection) itSection.before(aboutSection);
 const aiSection = document.querySelector('#praca-z-ai');
 if (aiSection) itSection.after(aiSection);
 competencies.querySelector('.section-head').remove();
 const compactSkills = document.createElement('div');
 compactSkills.id = 'kompetencje';
 compactSkills.className = 'automation-competencies';
 compactSkills.append(...competencies.children);
 automation.append(compactSkills);
 competencies.remove();
}
document.querySelector('.automation-logos')?.remove();
automation.querySelector('.section-head').after(document.querySelector('#kompetencje'));
document.querySelector('.support-area .support-intro')?.remove();
document.querySelector('.support-area .eyebrow')?.remove();
await initGithubActivity();
document.querySelectorAll('a[href="https://github.com/PatrykChoinski"]:not(.header-contacts a)').forEach(link=>link.classList.add('github-cta'));
initAnalytics();

initAds();
