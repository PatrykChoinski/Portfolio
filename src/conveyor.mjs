// The conveyor advances one carton pitch per cycle. The sensor is on the belt centreline.
export function conveyor(labels) {
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  return `<figure class="line-demo">
    <figcaption>
      <b>${labels.simulation}</b><strong>${labels.conveyor}</strong>
      <span class="line-state"></span>
      <button type="button" class="motion-control"></button>
    </figcaption>
    <svg viewBox="0 0 540 430" role="img" aria-label="${labels.diagram}">
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#224866"/></pattern>
        <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#8faac1"/><stop offset=".18" stop-color="#446781"/><stop offset="1" stop-color="#203d56"/></linearGradient>
        <linearGradient id="carton"><stop stop-color="#ffb547"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient>
        <clipPath id="window"><rect x="28" y="185" width="484" height="120"/></clipPath>
        <g id="parcel">
          <rect x="-46" y="228" width="92" height="70" rx="3" fill="url(#carton)"/>
          <path fill="#ce6208" d="M26 228h17q3 0 3 3v64q0 3-3 3H26Z"/>
          <path fill="#ffdbab" d="M-19 228h19v23l-9-5-10 5Z"/>
          <path stroke="#412411" stroke-width="2" d="M-36 285h17m-13-3v-12m-3 4 3-4 3 4m5 8v-12m-3 4 3-4 3 4"/>
        </g>
      </defs>
      <rect x="12" y="12" width="516" height="396" fill="url(#grid)"/>
      <g fill="none" stroke="#80aed0" stroke-width="2">
        <path d="M150 140v50h120v28M196 140v30h286v152"/>
        <path d="M210 90h96" stroke-dasharray="4 4"/>
        <path class="pulse" stroke="#ff8a1f" stroke-width="4" d="M270 218v-28H150v-50M196 140v30h286v152"/>
      </g>
      <g fill="url(#steel)">
        <rect x="64" y="38" width="154" height="110" rx="6"/>
        <rect x="296" y="38" width="184" height="110" rx="8"/>
        <rect x="78" y="330" width="23" height="58"/>
        <rect x="417" y="330" width="23" height="58"/>
        <rect x="27" y="298" width="486" height="49" rx="24"/>
      </g>
      <path d="M55 389h68m271 0h69" stroke="#7893aa" stroke-width="7"/>
      <path d="M48 397h443" stroke="#315674" stroke-width="2"/>
      <g font-family="Consolas,monospace" font-size="13" font-weight="700" fill="white">
        <text x="78" y="92">PLC</text><text x="314" y="66">HMI</text>
      </g>
      <path fill="#ff8a1f" d="M64 65h61v7H64Z"/>
      ${repeat(3,i=>`<g transform="translate(${129+28*i} 43)">
        <rect width="25" height="100" rx="2" fill="#557892" stroke="#0a1f33"/>
        ${repeat(8,j=>`<rect x="6" y="${9+j*11}" width="12" height="5" rx="1" fill="${j%3===i?'#ff7333':'#0a1f33'}" class="${j===4?'signal':''}"/>`)}
      </g>`)}
      ${repeat(5,i=>`<path stroke="#b4c3d1" stroke-width="3" d="M78 ${108+i*6}h32"/>`)}
      <rect x="309" y="76" width="158" height="57" rx="3" fill="#0a1f33"/>
      <path d="M318 119h141m-141-15h141m-141-15h141" stroke="#315674"/>
      <path class="trace" d="M318 118h21l13-27h28l12 27h17l14-27h20l13 27" fill="none" stroke="#ffb547" stroke-width="3"/>
      <circle cx="453" cy="61" r="5" fill="#ff8a1f" class="signal"/>
      <g clip-path="url(#window)"><g class="parcels">
        ${repeat(5,i=>`<use href="#parcel" x="${-66+168*i}"/>`)}
      </g></g>
      <rect x="254" y="201" width="32" height="20" rx="4" fill="#6086a5"/>
      <rect x="261" y="213" width="18" height="6" fill="#ff8a1f" class="signal"/>
      <path class="beam" d="M270 221v77" stroke="#ff4c00" stroke-width="3" stroke-dasharray="5 3"/>
      ${repeat(9,i=>`<g transform="translate(${52+54*i} 322)">
        <circle r="17" fill="#b4c3d1"/><circle r="13" fill="#3a4652"/>
        <path class="roller" d="M0-12V0H12" fill="none" stroke="#bdbfbe" stroke-width="3"/>
        <circle r="5" fill="#1e2022"/>
      </g>`)}
      <circle cx="484" cy="322" r="29" fill="#ff8a1f"/>
      <circle cx="484" cy="322" r="19" fill="#0a1f33"/>
      <path class="roller" d="M482 306h4v11h-4zm0 21h4v11h-4Z" fill="#ff8a1f"/>
    </svg>
  </figure>`;
}

export function initConveyor(labels) {
  const root = document.querySelector('.line-demo');
  const button = root.querySelector('button');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function setPaused(paused) {
    root.classList.toggle('paused',paused);
    root.querySelector('.line-state').textContent = paused ? labels.stopped : labels.running;
    button.setAttribute('aria-label', paused ? labels.play : labels.pause);
    button.textContent = paused ? '▶' : 'Ⅱ';
  }
  setPaused(reduce.matches);
  reduce.addEventListener('change', event=>setPaused(event.matches));
  button.onclick = ()=>setPaused(!root.classList.contains('paused'));
}
