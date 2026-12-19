import {controlSystem as system} from './data.mjs';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function icon(kind){
 const body={
 switch:'<rect x="10" y="27" width="100" height="42" rx="5"/><path d="M23 40h13v14H23zm22 0h13v14H45zm22 0h13v14H67zm22 0h10v14H89zM18 76h84"/>',
 router:'<rect x="15" y="35" width="90" height="36" rx="5"/><path d="M28 35V12m64 23V12M28 49h12m-6-6 6 6-6 6m45-12-6 6 6 6m-6-6h14"/><circle cx="55" cy="53" r="3" class="device-led"/>',
 server:'<rect x="30" y="8" width="60" height="72" rx="5"/><path d="M30 32h60M30 56h60M43 20h24M43 44h24M43 68h24"/><circle cx="78" cy="20" r="2" class="device-led"/><circle cx="78" cy="44" r="2" class="device-led"/>',
 erp:'<rect x="10" y="12" width="100" height="65" rx="4"/><path d="M10 28h100M27 39h22v23H27zm34 0h31M61 49h31M61 59h22"/>',
 vpn:'<path d="M60 8 94 20v25c0 18-18 29-34 36-16-7-34-18-34-36V20Z"/><rect class="device-display" x="46" y="39" width="28" height="24" rx="3"/><path d="M51 39v-8a9 9 0 0 1 18 0v8"/>',
 gateway:'<rect x="32" y="9" width="56" height="72" rx="4"/><path d="M42 23h36M42 32h36M5 51h40m-8-8 8 8-8 8m38-8h40m-8-8 8 8-8 8"/>',
 database:'<ellipse cx="60" cy="19" rx="36" ry="12"/><path d="M24 19v48c0 16 72 16 72 0V19M24 43c0 16 72 16 72 0"/>',
 hmi:'<rect x="12" y="12" width="96" height="58" rx="5"/><rect class="device-display" x="21" y="21" width="78" height="39" rx="2"/><path d="M30 49V37h12v12m9 0V29h12v20m9 0V39h12v10M47 79h26M60 70v9"/>',
 plc:'<rect x="12" y="14" width="42" height="64" rx="3"/><path d="M54 20h18v58H54m18-58h18v58H72m18-58h18v58H90M21 25h25M21 33h25M22 65h24"/><circle cx="26" cy="46" r="3" class="device-led"/><circle cx="39" cy="46" r="3"/><path d="M61 28v37m18-37v37m18-37v37"/>',
 temperature:'<rect x="25" y="12" width="70" height="67" rx="4"/><rect class="device-display" x="33" y="21" width="54" height="32" rx="2"/><path d="M40 44V30h10v14m8 0V30h10v14m8-14v14M38 65h9m9 0h9m9 0h9"/>',
 servo:'<rect x="35" y="8" width="50" height="72" rx="3"/><rect class="device-display" x="43" y="17" width="34" height="18" rx="2"/><path d="M44 44h32M44 51h32M44 58h32M44 65h32M47 80v6m26-6v6"/>',
 inverter:'<rect x="30" y="8" width="60" height="72" rx="3"/><rect class="device-display" x="39" y="17" width="42" height="20" rx="2"/><path d="M40 49h40M40 56h40M40 63h40M40 70h40"/><circle cx="46" cy="43" r="2" class="device-led"/>',
 valves:'<rect x="4" y="30" width="20" height="44" rx="2"/><path d="M24 23h88v51H24M41 23v51m18-51v51m18-51v51m18-51v51M24 42h88"/><circle cx="32" cy="58" r="4"/><circle cx="50" cy="58" r="4"/><circle cx="68" cy="58" r="4"/><circle cx="86" cy="58" r="4"/><circle cx="104" cy="58" r="4"/><path d="M12 39h4m-4 8h4m-4 8h4"/>'
 }[kind];
 return `<svg class="control-device-icon" viewBox="0 0 120 90" aria-hidden="true">${body}</svg>`;
}
const allDevices = [...system.layers.flatMap(layer => layer.devices), ...system.devices];

function deviceButton(device, height) {
 const network = device.network === 'all'
  ? 'Ethernet / EtherCAT / Modbus'
  : system.networks.find(item => item.id === device.network).label;
 return `<button type="button" class="control-device" data-device="${device.id}" data-network="${device.network}" aria-pressed="${device.id === 'plc'}" aria-controls="control-detail" style="--x:${device.x/11.2}%;--y:${device.y/height*100}%;--w:${device.w/11.2}%;--h:${device.h/height*100}%"><span class="control-device-tag">${device.tag}</span>${icon(device.kind)}<strong>${device.name}</strong><span class="control-device-network">${network}</span></button>`;
}

function integrationDiagram() {
 return `<div class="control-diagram control-integration" role="group" aria-label="Warstwy zarządzania, sieci i nadzoru"><svg class="control-wires" viewBox="0 0 1120 495" aria-hidden="true"><g class="wire-ethernet"><path d="M330 82H410M710 82H790M560 135V195M330 247H410M710 247H790M560 300V320H940V360M940 360V350H180V360M560 350V360M940 465V480H530V495"/></g><text x="571" y="165">Ethernet / IT</text><text x="733" y="237">DMZ</text><text x="733" y="340">Ethernet / OT</text></svg>${system.layers.map(layer => `<div class="integration-band" style="--band-y:${layer.y/4.95}%">${layer.title}</div>${layer.devices.map(device => deviceButton(device,495)).join('')}`).join('')}</div>`;
}

export function initControlSystem() {
 let root = document.querySelector('#system-sterowania');
 if (!root) {
  document.querySelector('#automatyka').insertAdjacentHTML('beforeend', `<div id="system-sterowania" class="control-section"><div class="section-head"><div><p class="eyebrow">ARCHITEKTURA AUTOMATYKI</p><h3 class="control-title">${system.title}</h3></div></div><p class="control-hint">Wybierz element, aby zobaczyć jego rolę.</p><details class="integration-layers">
    <summary><strong>${system.integrationTitle}</strong><span>${system.integrationInfo}</span></summary>
    ${integrationDiagram()}
  </details>
  <div class="control-diagram control-field" role="group" aria-label="Schemat systemu sterowania"><svg class="control-wires" viewBox="0 0 1120 415" aria-hidden="true"><g class="wire-ethernet"><path d="M530 0V25M270 85H400"/></g><g class="wire-ethercat"><path d="M530 145V195H105V235M175 310H205M345 310H375M515 310H575M755 310H800M930 310H960"/></g><g class="wire-modbus"><path d="M660 85H850"/></g><text x="305" y="74">Ethernet</text><text x="685" y="74">Modbus RTU / RS-485</text><text x="105" y="405" class="control-wire-note">SERWONAPĘDY + WYSPA ZAWOROWA</text><text x="825" y="405" class="control-wire-note">NAPĘDY SILNIKÓW</text></svg>${system.devices.map(device => deviceButton(device,415)).join('')}</div><div class="control-legend">${system.networks.map(network => `<div data-network="${network.id}"><i aria-hidden="true"></i><strong>${network.label}</strong><span>${network.description}</span></div>`).join('')}</div><div id="control-detail" class="control-detail" aria-live="polite" aria-atomic="true"></div></div>`);
  root = document.querySelector('#system-sterowania');
 }
 const layers = root.querySelector('.integration-layers');
 const detail = root.querySelector('#control-detail');
 const select = id => {
  const device = allDevices.find(item => item.id === id);
  root.querySelectorAll('[data-device]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.device === id)));
  if (layers.querySelector('[aria-pressed="true"]')) layers.append(detail);
  else root.append(detail);
  detail.innerHTML = `<div><p class="eyebrow">${device.tag}</p><h3>${device.name}</h3></div><div><p>${device.description}</p>${device.source ? `<a href="${escape(device.source)}" target="_blank" rel="noopener noreferrer">Interfejs EtherCAT EB80 — dokumentacja producenta ↗</a>` : ''}</div>`;
 };
 root.querySelectorAll('[data-device]').forEach(button => button.addEventListener('click', () => select(button.dataset.device)));
 layers.addEventListener('toggle', () => {
  if (!layers.open && layers.contains(detail)) select('plc');
 });
 select('plc');
}
