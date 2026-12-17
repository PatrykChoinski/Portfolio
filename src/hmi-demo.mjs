// Własne demo panelu operatorskiego linii do palet (800×480). Urządzenia, wartości i alarmy są
// umowne i typowe dla takiej linii: nie zawierają adresów, receptur ani danych konkretnej maszyny.
export const HMI_W=800,HMI_H=480;

const svg=(d,w=48)=>`<svg viewBox="0 0 ${w} ${w}" aria-hidden="true">${d}</svg>`;
const ICON={
 brander:svg('<rect x="8" y="30" width="32" height="8" rx="1"/><path d="M24 6v12M16 18h16l-3 8H19z"/><path d="M20 30c0-2 2-2 2-4M26 30c0-2 2-2 2-4"/>'),
 saw:svg('<circle cx="24" cy="22" r="12"/><circle cx="24" cy="22" r="3"/><path d="M24 10l3-4M36 22l4 3M24 34l-3 4M12 22l-4-3"/><path d="M4 40h40"/>'),
 mill:svg('<path d="M18 4h12v10H18zM21 14h6v6h-6zM22 20h4l-1 12h-2z"/><path d="M6 38h36v4H6z"/><path d="M14 34h20"/>'),
 stacker:svg('<path d="M8 42h32M10 36h28M10 30h28M10 24h28"/><path d="M40 6v36M40 12H28v6"/>'),
 main:svg('<rect x="3" y="18" width="10" height="12" rx="2"/><rect x="19" y="18" width="10" height="12" rx="2"/><rect x="35" y="18" width="10" height="12" rx="2"/><path d="M13 24h6M29 24h6"/>'),
 manual:svg('<path d="M17 27V13a2.5 2.5 0 0 1 5 0v11M22 12V9a2.5 2.5 0 0 1 5 0v15M27 11a2.5 2.5 0 0 1 5 0v14M32 15a2.5 2.5 0 0 1 5 0v14c0 7-5 12-11 12-5 0-8-3-10-7l-5-8a2.5 2.5 0 0 1 4-3l4 4"/>'),
 settings:svg('<circle cx="24" cy="24" r="6"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>'),
 alarms:svg('<path d="M24 6c-8 0-12 6-12 14v9l-4 6h32l-4-6v-9c0-8-4-14-12-14zM19 39a5 5 0 0 0 10 0"/>'),
 counters:svg('<rect x="6" y="12" width="36" height="24" rx="3"/><path d="M14 20v8M22 20h4v4h-4v4h4M32 20h4v8h-4"/>'),
 user:svg('<circle cx="24" cy="16" r="8"/><path d="M8 42c0-9 7-14 16-14s16 5 16 14"/>')
};

export const hmiStations=[
 {id:'brander',name:{pl:'Wypalarka',en:'Branding unit'},devices:[
  {key:'heat',kind:'heater',name:{pl:'Grzałka stempla',en:'Stamp heater'}},
  {key:'press',kind:'valve',name:{pl:'Siłownik stempla',en:'Stamp cylinder'}},
  {key:'part',kind:'sensor',name:{pl:'Czujnik obecności',en:'Presence sensor'}}]},
 {id:'saw',name:{pl:'Obrzynarka',en:'Trimming saw'},devices:[
  {key:'motor',kind:'motor',name:{pl:'Silnik piły',en:'Saw motor'},unit:'Hz',run:50},
  {key:'clamp',kind:'valve',name:{pl:'Docisk deski',en:'Board clamp'}},
  {key:'limit',kind:'sensor',name:{pl:'Krańcówka wózka',en:'Carriage limit'}}]},
 {id:'mill',name:{pl:'Frezarka',en:'Milling unit'},devices:[
  {key:'spindle',kind:'motor',name:{pl:'Wrzeciono',en:'Spindle'},unit:'obr/min',run:18000},
  {key:'feed',kind:'motor',name:{pl:'Posuw',en:'Feed drive'},unit:'mm/s',run:120},
  {key:'dust',kind:'motor',name:{pl:'Odciąg wiórów',en:'Chip extraction'}}]},
 {id:'stacker',name:{pl:'Układarka',en:'Stacker'},devices:[
  {key:'lift',kind:'motor',name:{pl:'Podnośnik',en:'Lift'},unit:'mm',run:850},
  {key:'grip',kind:'valve',name:{pl:'Chwytak',en:'Gripper'}},
  {key:'full',kind:'sensor',name:{pl:'Stos pełny',en:'Stack full'}}]}
];
export const hmiParams=[
 {key:'cycle',name:{pl:'Czas taktu',en:'Cycle time'},unit:'s',min:2,max:20,dot:1},
 {key:'temp',name:{pl:'Temperatura stempla',en:'Stamp temperature'},unit:'°C',min:20,max:250,dot:0},
 {key:'batch',name:{pl:'Palet w zleceniu',en:'Pallets per order'},unit:'szt.',min:1,max:500,dot:0},
 {key:'stack',name:{pl:'Palet na stosie',en:'Pallets per stack'},unit:'szt.',min:2,max:20,dot:0}
];

const EN={
 'Główny':'Main','Ręczne':'Manual','Ustawienia':'Settings','Alarmy':'Alarms','Liczniki':'Counters',
 'START':'START','STOP':'STOP','RESET':'RESET','AUTOMAT':'AUTO','PRACA':'WORK','GOTOWA':'READY','RĘCZNIE':'MANUAL',
 'Palety':'Pallets','Takt':'Cycle','Temperatura':'Temperature','Stos':'Stack','Wyjście':'Output',
 'ZAŁ':'ON','WYŁ':'OFF','Język':'Language','Parametry linii':'Line parameters','Panel':'Panel',
 'Operator':'Operator','Zmiana':'Shift','Razem':'Total','Ostatnie zlecenie':'Last order','Zeruj liczniki':'Reset counters',
 'Brak alarmów.':'No alarms.','potwierdzony':'acknowledged','aktywny':'active','Potwierdź':'Acknowledge',
 'Otwórz osłonę':'Open guard','Wyłącznik bezpieczeństwa':'Emergency stop','Brak palety':'No pallet',
 'Osłona otwarta – automat zatrzymany':'Guard open – auto stopped',
 'Wciśnięty wyłącznik bezpieczeństwa':'Emergency stop pressed',
 'Brak palety na podajniku':'No pallet on the feeder',
 'Zatrzymaj automat, aby sterować ręcznie.':'Stop the auto cycle to control outputs manually.',
 'Wybierz stację i załącz wyjście.':'Pick a station and switch an output.',
 'Potwierdź alarmy przed startem':'Acknowledge alarms before start',
 'Partia zakończona – zresetuj licznik':'Order finished – reset the counter',
 'Niepoprawna wartość':'Invalid value','Zakres':'Range','Klawiatura':'Keypad','szt.':'pcs','obr/min':'rpm',
 'Demonstracyjny panel HMI':'Demo HMI panel','Wersja demonstracyjna':'Demo version'
};
export const hmiText=(lang,s)=>lang==='en'?(EN[s]??String(s).replace(/^Zakres/,'Range')):s;

export function createHmiState(){
 return {running:false,step:-1,elapsed:0,count:0,total:1284,params:{cycle:6,temp:180,batch:50,stack:10},temp:22,
  alarms:[],out:{},station:0,lang:'pl'};
}
const anyOut=(s,i)=>Object.keys(s.out).some(k=>s.out[k]&&k.startsWith(i+':'));

// Jeden krok symulacji: stacje pracują po kolei, pełny obieg to jedna paleta.
export function stepHmi(state,dt){
 const s=structuredClone(state);
 const heating=s.running||s.out['0:heat'];
 const target=heating?s.params.temp:22;
 s.temp+=Math.sign(target-s.temp)*Math.min(Math.abs(target-s.temp),dt*0.02);
 if(!s.running)return s;
 s.elapsed+=dt;
 const slot=s.params.cycle*1000/hmiStations.length;
 while(s.elapsed>=slot){
  s.elapsed-=slot;
  s.step=(s.step+1)%hmiStations.length;
  if(s.step===0){s.count++;s.total++;}
  if(s.count>=s.params.batch){s.running=false;s.step=-1;s.elapsed=0;break;}
 }
 return s;
}

export function startHmi(state){
 if(state.alarms.some(a=>!a.ack))return {...state,error:'Potwierdź alarmy przed startem'};
 if(state.count>=state.params.batch)return {...state,error:'Partia zakończona – zresetuj licznik'};
 return {...state,running:true,error:null,out:{}};
}
export const stopHmi=state=>({...state,running:false,step:-1,elapsed:0});
export const resetHmi=state=>({...stopHmi(state),count:0,error:null});
export function toggleHmiOutput(state,station,key){
 if(state.running)return {...state,error:'Zatrzymaj automat, aby sterować ręcznie.'};
 const k=`${station}:${key}`;return {...state,error:null,out:{...state.out,[k]:!state.out[k]}};
}

export function setHmiParam(state,key,raw){
 const p=hmiParams.find(x=>x.key===key);
 const v=Number(String(raw).replace(',','.'));
 if(!p||!Number.isFinite(v))return {state,error:'Niepoprawna wartość'};
 if(v<p.min||v>p.max)return {state,error:`Zakres ${p.min} … ${p.max}`};
 return {state:{...state,params:{...state.params,[key]:Number(v.toFixed(p.dot))}},error:null};
}

export function raiseHmiAlarm(state,text){
 const alarm={id:state.alarms.length+1,text,time:new Date().toLocaleTimeString('pl-PL'),ack:false};
 return {...stopHmi(state),out:{},alarms:[alarm,...state.alarms].slice(0,6)};
}
export const ackHmiAlarms=state=>({...state,alarms:state.alarms.map(a=>({...a,ack:true}))});

// Stan pojedynczego urządzenia: [czy aktywne, tekst wartości].
export function hmiDevice(s,i,d){
 const work=s.step===i,phase=work?s.elapsed/(s.params.cycle*1000/hmiStations.length):0,man=s.out[`${i}:${d.key}`];
 if(d.kind==='heater')return [s.running||!!man,`${Math.round(s.temp)} °C`];
 if(d.kind==='sensor'){const on=d.key==='full'?s.count>0&&s.count%s.params.stack===0:work&&phase<.8;return [on,null];}
 const on=!!man||(d.kind==='motor'&&d.key!=='lift'&&d.key!=='feed'?s.running:work&&phase>.15&&phase<.75);
 return [on,d.unit?`${on?d.run:0} ${d.unit}`:null];
}

const SCREENS=[['main','Główny'],['manual','Ręczne'],['settings','Ustawienia'],['counters','Liczniki'],['alarms','Alarmy']];
const ALARMS=[['guard','Otwórz osłonę','Osłona otwarta – automat zatrzymany'],['estop','Wyłącznik bezpieczeństwa','Wciśnięty wyłącznik bezpieczeństwa'],['pallet','Brak palety','Brak palety na podajniku']];

export function initHmi(root){
 let st=createHmiState(),screen='main',edit=null,entry='',kpError='';
 root.innerHTML=`<div class="hmi-stage"><div class="hmi-panel" role="application"></div></div>`;
 const stage=root.querySelector('.hmi-stage'),panel=root.querySelector('.hmi-panel');
 const fit=()=>{const k=stage.clientWidth/HMI_W;panel.style.transform=`scale(${k})`;stage.style.height=HMI_H*k+'px';};
 new ResizeObserver(fit).observe(stage);fit();
 const t=s=>hmiText(st.lang,s),L=o=>o[st.lang];
 const fmt=(v,d)=>Number(v).toFixed(d);
 const open=()=>st.alarms.filter(a=>!a.ack).length;
 const state=i=>anyOut(st,i)?'manual':st.step===i?'work':st.running?'wait':'idle';
 const label={work:'PRACA',wait:'GOTOWA',idle:'STOP',manual:'RĘCZNIE'};
 const progress=i=>st.step===i?Math.round(st.elapsed/(st.params.cycle*1000/hmiStations.length)*100):0;
 const lamp=(on,kind)=>`<em class="hmi-lamp" data-kind="${kind}" data-on="${on}"></em>`;
 const dev=(i,d)=>{const [on,val]=hmiDevice(st,i,d);return `<li data-dev="${i}:${d.key}">${lamp(on,d.kind)}<span>${L(d.name)}</span><b>${val??(on?t('ZAŁ'):t('WYŁ'))}</b></li>`;};
 const views={
  main:()=>`<div class="hmi-line">${hmiStations.map((s,i)=>`<div class="hmi-tile" data-state="${state(i)}"><div class="hmi-ico">${ICON[s.id]}</div><span>${L(s.name)}</span><b>${t(label[state(i)])}</b><i style="width:${progress(i)}%"></i></div>`).join('<span class="hmi-flow" aria-hidden="true">›</span>')}</div>
  <div class="hmi-devs">${hmiStations.map((s,i)=>`<ul>${s.devices.map(d=>dev(i,d)).join('')}</ul>`).join('')}</div>
  <div class="hmi-bottom"><div class="hmi-values"><div><span>${t('Palety')}</span><b data-hmi="count">${st.count} / ${st.params.batch}</b></div><div><span>${t('Stos')}</span><b data-hmi="stack">${st.count%st.params.stack} / ${st.params.stack}</b></div><div><span>${t('Takt')}</span><b>${fmt(st.params.cycle,1)} s</b></div><div><span>${t('Temperatura')}</span><b data-hmi="temp">${fmt(st.temp,0)} °C</b></div></div>
  <div class="hmi-actions"><button data-act="start" class="go" ${st.running?'disabled':''}>${ICON.main}START</button><button data-act="stop" class="halt">STOP</button><button data-act="reset">RESET</button></div></div>`,
  manual:()=>`<div class="hmi-tabs">${hmiStations.map((s,i)=>`<button data-station="${i}" aria-pressed="${st.station===i}">${ICON[s.id]}${L(s.name)}</button>`).join('')}</div>
  <p class="hmi-note">${t(st.running?'Zatrzymaj automat, aby sterować ręcznie.':'Wybierz stację i załącz wyjście.')}</p>
  <div class="hmi-outs">${hmiStations[st.station].devices.map(d=>{const [on,val]=hmiDevice(st,st.station,d);return `<div data-dev="${st.station}:${d.key}">${lamp(on,d.kind)}<span>${L(d.name)}</span><b>${val??''}</b>${d.kind==='sensor'?`<small>${t('Wyjście')}: –</small>`:`<button data-out="${d.key}" aria-pressed="${!!st.out[`${st.station}:${d.key}`]}" ${st.running?'disabled':''}>${st.out[`${st.station}:${d.key}`]?t('ZAŁ'):t('WYŁ')}</button>`}</div>`;}).join('')}</div>`,
  settings:()=>`<div class="hmi-set"><section><h4>${t('Parametry linii')}</h4>${hmiParams.map(p=>`<label>${L(p.name)}<button data-edit="${p.key}">${fmt(st.params[p.key],p.dot)}</button><small>${t(p.unit)} · ${p.min} … ${p.max}</small></label>`).join('')}</section>
  <section><h4>${t('Panel')}</h4><label>${t('Język')}<span class="hmi-lang">${[['pl','Polski'],['en','English']].map(([k,n])=>`<button data-lang="${k}" aria-pressed="${st.lang===k}">${k.toUpperCase()} · ${n}</button>`).join('')}</span></label>
  <label>${t('Operator')}<span class="hmi-user">${ICON.user}${t('Operator')} 1</span></label><p class="hmi-note">${t('Wersja demonstracyjna')}</p></section></div>`,
  counters:()=>`<div class="hmi-count">${[['Palety',`${st.count} / ${st.params.batch}`],['Zmiana',st.count],['Razem',st.total],['Stos',`${st.count%st.params.stack} / ${st.params.stack}`]].map(([k,v])=>`<div><span>${t(k)}</span><b>${v}</b></div>`).join('')}</div>
  <div class="hmi-actions"><button data-act="reset">${t('Zeruj liczniki')}</button></div>`,
  alarms:()=>`<div class="hmi-alarms">${st.alarms.length?st.alarms.map(a=>`<div class="${a.ack?'ack':''}"><time>${a.time}</time><span>${t(a.text)}</span><b>${t(a.ack?'potwierdzony':'aktywny')}</b></div>`).join(''):`<p class="hmi-note">${t('Brak alarmów.')}</p>`}</div>
  <div class="hmi-actions">${ALARMS.map(([k,b])=>`<button data-alarm="${k}">${t(b)}</button>`).join('')}<button data-act="ack" class="go" ${open()?'':'disabled'}>${t('Potwierdź')}</button></div>`
 };
 const keypad=()=>{if(!edit)return '';const p=hmiParams.find(x=>x.key===edit);
  return `<div class="hmi-kp-wrap"><div class="hmi-kp" role="dialog" aria-label="${t('Klawiatura')}: ${L(p.name)}"><div class="t">${L(p.name)}</div><div class="d" data-hmi="entry">${entry||'&nbsp;'}</div><div class="r"><span>min ${p.min}</span><span>${kpError?t(kpError):''}</span><span>max ${p.max}</span></div><div class="g">${['7','8','9','⌫','4','5','6','C','1','2','3','Esc','0',',','','OK'].map(k=>k?`<button data-key="${k}">${k}</button>`:'<span></span>').join('')}</div></div></div>`;};
 const clock=()=>new Date().toLocaleTimeString(st.lang==='en'?'en-GB':'pl-PL',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const render=()=>{
  panel.setAttribute('aria-label',t('Demonstracyjny panel HMI'));
  panel.innerHTML=`<div class="hmi-top"><b>${t(SCREENS.find(s=>s[0]===screen)[1])}</b><span class="hmi-who">${ICON.user}${t('Operator')} 1</span><span class="hmi-clock" data-hmi="clock">${clock()}</span><span class="hmi-flag">${st.lang.toUpperCase()}</span><span class="hmi-mode" data-run="${st.running}">${st.running?t('AUTOMAT'):'STOP'}</span><button class="hmi-bell" data-go="alarms" aria-label="${t('Alarmy')}: ${open()}">${ICON.alarms}${open()?`<i>${open()}</i>`:''}</button></div>
  <div class="hmi-nav">${SCREENS.map(([id,name])=>`<button data-go="${id}" aria-current="${id===screen}">${ICON[id]}${t(name)}</button>`).join('')}</div>
  <div class="hmi-main">${views[screen]()}${st.error?`<p class="hmi-error">${t(st.error)}</p>`:''}</div>${keypad()}`;
 };
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.go){screen=b.dataset.go;st={...st,error:null};}
  const act=b.dataset.act;
  if(act==='start')st=startHmi(st);if(act==='stop')st=stopHmi(st);if(act==='reset')st=resetHmi(st);if(act==='ack')st=ackHmiAlarms(st);
  if(b.dataset.alarm)st=raiseHmiAlarm(st,ALARMS.find(a=>a[0]===b.dataset.alarm)[2]);
  if(b.dataset.station)st={...st,station:Number(b.dataset.station)};
  if(b.dataset.out)st=toggleHmiOutput(st,st.station,b.dataset.out);
  if(b.dataset.lang)st={...st,lang:b.dataset.lang};
  if(b.dataset.edit){edit=b.dataset.edit;entry='';kpError='';}
  const k=b.dataset.key;
  if(k){if(k==='Esc')edit=null;else if(k==='C')entry='';else if(k==='⌫')entry=entry.slice(0,-1);
   else if(k==='OK'){const r=setHmiParam(st,edit,entry);if(r.error)kpError=r.error;else{st=r.state;edit=null;}}
   else if(entry.length<6&&!(k===','&&entry.includes(',')))entry+=k;}
  render();
 });
 // Odświeżanie w miejscu: bez podmiany przycisków, więc kliknięcia w trakcie pracy nie giną.
 const refresh=()=>{
  panel.querySelectorAll('.hmi-tile').forEach((el,i)=>{el.dataset.state=state(i);el.querySelector('b').textContent=t(label[state(i)]);el.querySelector('i').style.width=progress(i)+'%';});
  panel.querySelectorAll('[data-dev]').forEach(el=>{const [i,key]=el.dataset.dev.split(':');const d=hmiStations[i].devices.find(x=>x.key===key);const [on,val]=hmiDevice(st,Number(i),d);
   el.querySelector('.hmi-lamp').dataset.on=on;const b=el.querySelector('b');if(el.tagName==='LI')b.textContent=val??(on?t('ZAŁ'):t('WYŁ'));else if(val)b.textContent=val;});
  const set=(k,v)=>{const e=panel.querySelector(`[data-hmi="${k}"]`);if(e)e.textContent=v;};
  set('count',`${st.count} / ${st.params.batch}`);set('stack',`${st.count%st.params.stack} / ${st.params.stack}`);set('temp',`${fmt(st.temp,0)} °C`);set('clock',clock());
 };
 let last=performance.now();
 setInterval(()=>{const now=performance.now(),was=st.running;st=stepHmi(st,now-last);last=now;if(was!==st.running)render();else refresh();},250);
 render();
}
