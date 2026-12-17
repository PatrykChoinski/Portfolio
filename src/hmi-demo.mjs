// Własne, uproszczone demo panelu operatorskiego (800×480). Nazwy i wartości są umowne:
// nie odwzorowuje żadnej konkretnej maszyny, pokazuje tylko sposób pracy panelu.
export const HMI_W=800,HMI_H=480;
export const hmiStations=['Stacja 1','Stacja 2','Stacja 3','Stacja 4'];
export const hmiParams=[
 {key:'cycle',name:'Czas taktu',unit:'s',min:2,max:20,dot:1},
 {key:'temp',name:'Temperatura zadana',unit:'°C',min:20,max:250,dot:0},
 {key:'batch',name:'Wielkość partii',unit:'szt.',min:1,max:500,dot:0}
];

export function createHmiState(){
 return {running:false,step:-1,elapsed:0,count:0,params:{cycle:6,temp:180,batch:50},temp:22,alarms:[],manual:hmiStations.map(()=>false)};
}

// Jeden krok symulacji: stacje pracują po kolei, pełny obieg to jeden detal.
export function stepHmi(state,dt){
 const s=structuredClone(state);
 const target=s.running?s.params.temp:22;
 s.temp+=Math.sign(target-s.temp)*Math.min(Math.abs(target-s.temp),dt*0.02);
 if(!s.running)return s;
 s.elapsed+=dt;
 const slot=s.params.cycle*1000/hmiStations.length;
 while(s.elapsed>=slot){
  s.elapsed-=slot;
  s.step=(s.step+1)%hmiStations.length;
  if(s.step===0&&s.count>=0)s.count++;
  if(s.count>=s.params.batch){s.running=false;s.step=-1;s.elapsed=0;break;}
 }
 return s;
}

export function startHmi(state){
 if(state.alarms.some(a=>!a.ack))return {...state,error:'Potwierdź alarmy przed startem'};
 if(state.count>=state.params.batch)return {...state,error:'Partia zakończona – zresetuj licznik'};
 return {...state,running:true,error:null,manual:state.manual.map(()=>false)};
}
export const stopHmi=state=>({...state,running:false,step:-1,elapsed:0});
export const resetHmi=state=>({...stopHmi(state),count:0,error:null});

export function setHmiParam(state,key,raw){
 const p=hmiParams.find(x=>x.key===key);
 const v=Number(String(raw).replace(',','.'));
 if(!p||!Number.isFinite(v))return {state,error:'Niepoprawna wartość'};
 if(v<p.min||v>p.max)return {state,error:`Zakres ${p.min} … ${p.max}`};
 return {state:{...state,params:{...state.params,[key]:Number(v.toFixed(p.dot))}},error:null};
}

export function raiseHmiAlarm(state,text){
 const alarm={id:state.alarms.length+1,text,time:new Date().toLocaleTimeString('pl-PL'),ack:false};
 return {...stopHmi(state),alarms:[alarm,...state.alarms].slice(0,6)};
}
export const ackHmiAlarms=state=>({...state,alarms:state.alarms.map(a=>({...a,ack:true}))});

const SCREENS=[['main','Główny','▦'],['manual','Ręczne','✋'],['settings','Ustawienia','⚙'],['alarms','Alarmy','🔔']];

export function initHmi(root){
 let st=createHmiState(),screen='main',edit=null,entry='',kpError='';
 root.innerHTML=`<div class="hmi-stage"><div class="hmi-panel" role="application" aria-label="Demonstracyjny panel HMI"></div></div>`;
 const stage=root.querySelector('.hmi-stage'),panel=root.querySelector('.hmi-panel');
 const fit=()=>{const k=stage.clientWidth/HMI_W;panel.style.transform=`scale(${k})`;stage.style.height=HMI_H*k+'px';};
 new ResizeObserver(fit).observe(stage);fit();
 const fmt=(v,d)=>Number(v).toFixed(d);
 const open=()=>st.alarms.filter(a=>!a.ack).length;
 const state=i=>st.manual[i]?'manual':st.step===i?'work':st.running?'wait':'idle';
 const label={work:'PRACA',wait:'GOTOWA',idle:'STOP',manual:'RĘCZNIE'};
 const views={
  main:()=>`<div class="hmi-stations">${hmiStations.map((n,i)=>`<div class="hmi-tile" data-state="${state(i)}"><span>${n}</span><b>${label[state(i)]}</b><i style="width:${st.step===i?Math.round(st.elapsed/(st.params.cycle*1000/hmiStations.length)*100):0}%"></i></div>`).join('')}</div>
  <div class="hmi-values"><div><span>Detale</span><b data-hmi="count">${st.count} / ${st.params.batch}</b></div><div><span>Takt</span><b>${fmt(st.params.cycle,1)} s</b></div><div><span>Temperatura</span><b data-hmi="temp">${fmt(st.temp,0)} °C</b></div></div>
  <div class="hmi-actions"><button data-act="start" class="go" ${st.running?'disabled':''}>START</button><button data-act="stop" class="halt">STOP</button><button data-act="reset">RESET</button></div>`,
  manual:()=>`<p class="hmi-note">${st.running?'Zatrzymaj automat, aby sterować ręcznie.':'Przytrzymaj przycisk, aby poruszyć stacją.'}</p><div class="hmi-manual">${hmiStations.map((n,i)=>`<div><span>${n}</span><button data-jog="${i}" ${st.running?'disabled':''}>◀ Wstecz</button><button data-jog="${i}" ${st.running?'disabled':''}>Naprzód ▶</button><em data-state="${state(i)}"></em></div>`).join('')}</div>`,
  settings:()=>`<div class="hmi-params">${hmiParams.map(p=>`<label>${p.name}<button data-edit="${p.key}">${fmt(st.params[p.key],p.dot)}</button><small>${p.unit} · ${p.min} … ${p.max}</small></label>`).join('')}</div>`,
  alarms:()=>`<div class="hmi-alarms">${st.alarms.length?st.alarms.map(a=>`<div class="${a.ack?'ack':''}"><time>${a.time}</time><span>${a.text}</span><b>${a.ack?'potwierdzony':'aktywny'}</b></div>`).join(''):'<p class="hmi-note">Brak alarmów.</p>'}</div>
  <div class="hmi-actions"><button data-act="alarm">Otwórz osłonę</button><button data-act="ack" ${open()?'':'disabled'}>Potwierdź</button></div>`
 };
 const keypad=()=>{if(!edit)return '';const p=hmiParams.find(x=>x.key===edit);
  return `<div class="hmi-kp-wrap"><div class="hmi-kp" role="dialog" aria-label="Klawiatura: ${p.name}"><div class="t">${p.name}</div><div class="d" data-hmi="entry">${entry||'&nbsp;'}</div><div class="r"><span>min ${p.min}</span><span>${kpError}</span><span>max ${p.max}</span></div><div class="g">${['7','8','9','⌫','4','5','6','C','1','2','3','Esc','0',',','','OK'].map(k=>k?`<button data-key="${k}">${k}</button>`:'<span></span>').join('')}</div></div></div>`;};
 const render=()=>{
  panel.innerHTML=`<div class="hmi-top"><b>${SCREENS.find(s=>s[0]===screen)[1]}</b><span class="hmi-mode" data-run="${st.running}">${st.running?'AUTOMAT':'STOP'}</span><button class="hmi-bell" data-go="alarms" aria-label="Alarmy: ${open()}">🔔${open()?`<i>${open()}</i>`:''}</button></div>
  <div class="hmi-nav">${SCREENS.map(([id,name,icon])=>`<button data-go="${id}" aria-current="${id===screen}"><span aria-hidden="true">${icon}</span>${name}</button>`).join('')}</div>
  <div class="hmi-main">${views[screen]()}${st.error?`<p class="hmi-error">${st.error}</p>`:''}</div>${keypad()}`;
 };
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.go){screen=b.dataset.go;st={...st,error:null};}
  const act=b.dataset.act;
  if(act==='start')st=startHmi(st);if(act==='stop')st=stopHmi(st);if(act==='reset')st=resetHmi(st);
  if(act==='alarm')st=raiseHmiAlarm(st,'Osłona otwarta – automat zatrzymany');if(act==='ack')st=ackHmiAlarms(st);
  if(b.dataset.edit){edit=b.dataset.edit;entry='';kpError='';}
  const k=b.dataset.key;
  if(k){if(k==='Esc')edit=null;else if(k==='C')entry='';else if(k==='⌫')entry=entry.slice(0,-1);
   else if(k==='OK'){const r=setHmiParam(st,edit,entry);if(r.error)kpError=r.error;else{st=r.state;edit=null;}}
   else if(entry.length<6&&!(k===','&&entry.includes(',')))entry+=k;}
  render();
 });
 // Odświeżanie w miejscu: bez podmiany przycisków, więc kliknięcia w trakcie pracy nie giną.
 const refresh=()=>{
  panel.querySelectorAll('.hmi-tile').forEach((t,i)=>{t.dataset.state=state(i);t.querySelector('b').textContent=label[state(i)];t.querySelector('i').style.width=(st.step===i?Math.round(st.elapsed/(st.params.cycle*1000/hmiStations.length)*100):0)+'%';});
  panel.querySelectorAll('.hmi-manual em').forEach((e,i)=>e.dataset.state=state(i));
  const set=(k,v)=>{const e=panel.querySelector(`[data-hmi="${k}"]`);if(e)e.textContent=v;};
  set('count',`${st.count} / ${st.params.batch}`);set('temp',`${fmt(st.temp,0)} °C`);
 };
 const jog=(e,on)=>{const b=e.target.closest('[data-jog]');if(!b||b.disabled)return;st={...st,manual:st.manual.map((v,i)=>i===Number(b.dataset.jog)?on:v)};refresh();};
 panel.addEventListener('pointerdown',e=>jog(e,true));
 addEventListener('pointerup',()=>{if(st.manual.some(Boolean)){st={...st,manual:st.manual.map(()=>false)};refresh();}});
 let last=performance.now();
 setInterval(()=>{const now=performance.now(),was=st.running;st=stepHmi(st,now-last);last=now;if(was!==st.running)render();else refresh();},250);
 render();
}
