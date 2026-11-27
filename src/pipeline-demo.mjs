import {pipelineFlow} from './data.mjs';

const labels = {
 'Checkout': 'Pobranie projektu',
 'Compile project': 'Kompilacja programu PLC',
 'Deploy application to runtime (login, download, start)': 'Wgranie i uruchomienie na sterowniku',
 'Run smoke test': 'Test działania aplikacji',
 'Write consolidated report': 'Raport testów'
};
const statuses = {success:'Zakończono', failure:'Błąd', skipped:'Pominięto', pending:'Oczekuje', running:'W toku'};
const icons = {success:'✓', failure:'×', skipped:'−', pending:'○', running:'↻'};
let disposePrevious = () => {};

function duration(seconds) {
 const minutes = Math.floor(seconds / 60);
 return minutes ? `${minutes} min ${seconds % 60} s` : `${seconds} s`;
}

export function initPipeline(root, runs) {
 disposePrevious();
 if (!root) return;
 let timer;
 let position = Infinity;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 root.innerHTML = `<ol class="pipeline-flow" aria-label="Od commitu do raportu">${pipelineFlow.map(stage => `<li data-stage="${stage.id}"><strong>${stage.title}</strong><span>${stage.description}</span></li>`).join('')}</ol><div class="pipeline-toolbar"><label>Przebieg <select id="pipeline-run">${runs.map((run,index)=>`<option value="${index}">#${run.number} · ${run.date.slice(0,10)} · ${run.result==='success'?'udany':'błąd kompilacji'}</option>`).join('')}</select></label><button id="pipeline-play" type="button">Odtwórz Actions ▶</button></div><p class="pipeline-note">Odtworzenie rzeczywistego przebiegu GitHub Actions w skróconym czasie.</p><ol class="pipeline-steps"></ol><p id="pipeline-result" role="status"></p><a class="text-link pipeline-source" target="_blank" rel="noopener noreferrer">Zobacz przebieg w GitHub Actions ↗</a>`;
 const flow = root.querySelector('.pipeline-flow');
 const cardBody = root.closest('.pipeline-project')?.querySelector('.card-body');
 if (cardBody) { cardBody.querySelector('.tags')?.remove(); flow.classList.add('pipeline-flow-vertical'); cardBody.append(flow); }
 const select = root.querySelector('select');
 const button = root.querySelector('button');

 function render() {
  const run = runs[Number(select.value)];
  root.querySelector('.pipeline-source').href = run.url;
  root.dataset.state = position < run.steps.length ? 'running' : run.result;
  const finished = position >= run.steps.length;
  flow.querySelectorAll('[data-stage]').forEach(stage => {
   let state = 'success';
   if (stage.dataset.stage === 'ci') state = finished ? run.result : position < run.steps.length - 1 ? 'running' : run.result;
   if (stage.dataset.stage === 'report') state = finished ? run.steps.at(-1).result : position === run.steps.length - 1 ? 'running' : 'pending';
   stage.dataset.state = state;
  });
  root.querySelector('.pipeline-steps').innerHTML = run.steps.map((step,index) => {
   const state = index < position ? step.result : index === position ? 'running' : 'pending';
   return `<li data-state="${state}"><span class="pipeline-status" aria-hidden="true">${icons[state]}</span><span>${labels[step.name]}<small>${statuses[state]}</small></span><time>${index < position ? duration(step.seconds) : '—'}</time></li>`;
  }).join('');
  root.querySelector('#pipeline-result').textContent = position < run.steps.length
   ? 'Odtwarzanie przebiegu…'
   : run.result === 'success'
    ? 'Kompilacja, wdrożenie i test zakończone powodzeniem.'
    : 'Błąd kompilacji — wdrożenie i test zostały pominięte.';
 }

 function play() {
  clearInterval(timer);
  if (motion.matches) {position = Infinity; render(); return;}
  position = 0;
  render();
  timer = setInterval(() => {
   position++;
   render();
   if (position >= runs[Number(select.value)].steps.length) clearInterval(timer);
  }, 850);
 }

 const observer = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  observer.disconnect();
  play();
 }, {threshold:0.35});
 if (!motion.matches) observer.observe(root);
 select.addEventListener('change', () => {
  observer.disconnect();
  clearInterval(timer);
  position = Infinity;
  button.textContent = 'Odtwórz Actions ▶';
  render();
 });
 button.addEventListener('click', () => {
  observer.disconnect();
  button.textContent = 'Odtwórz ponownie ↻';
  play();
 });
 disposePrevious = () => {clearInterval(timer); observer.disconnect();};
 render();
}
