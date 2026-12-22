/* Grafische elementen · simple mode (?simple) of the Specimen tool.
   Not for making posts: pick one graphic element, colour it, download it (transparent SVG/PNG) and place it in your own design.
   Drives the full tool through its own setP / stepCell / exportPNG / exportSVG. */
(() => {
  if (!new URLSearchParams(location.search).has('simple')) return;
  const app = document.querySelector('.hty');
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../simple.css'; document.head.appendChild(css);
  app.classList.add('sx-on');
  // portal mode: no wheel-zoom or space-pan on the canvas. Scrolling scrolls the page, the image always fits.
  addEventListener('wheel', e => e.stopImmediatePropagation(), { capture: true });
  addEventListener('keydown', e => { if (e.code === 'Space') e.stopImmediatePropagation(); }, { capture: true });
  let rf; addEventListener('resize', () => { clearTimeout(rf); rf = setTimeout(() => window.HTY && HTY.canvas && HTY.canvas.fit(), 120); });

  // element → its own natural shape (no format choice: the designer scales it in their layout)
  const ELEMENTS = [['neuron', 'Neuron', '3000x3000'], ['raster', 'Spike raster', '3000x1000'], ['ap', 'Zenuwimpuls', '3000x1000']];
  // per-element settings: [key, label, type, extra, show?]   r = slider [min,max,step], s = segmented [[v,label]…], b = switch
  const A = a => () => P.asset === a;
  const SETTINGS = [
    ['lineMode', 'Lijn', 's', [['ink', 'Gelijk'], ['true', 'Echte dikte']], A('neuron')],
    ['inkW', 'Lijndikte', 'r', [.2, 4, .05], () => P.asset === 'neuron' && P.lineMode === 'ink'],
    ['yaw', 'Draaien', 'r', [-180, 180, 1], A('neuron')],
    ['pitch', 'Kantelen', 'r', [-90, 90, 1], A('neuron')],
    ['compLabels', 'Namen van onderdelen', 'b', 0, A('neuron')],
    ['scalebar', 'Schaalbalk', 'b', 0, A('neuron')],
    ['rMode', 'Patroon', 's', [['cell', 'Cel'], ['circuit', 'Circuit'], ['beat', 'Op de beat']], A('raster')],
    ['rN', 'Rijen', 'r', [4, 60, 1], A('raster')],
    ['rTick', 'Lijndikte', 'r', [.2, 6, .05], A('raster')],
    ['rTickH', 'Lijnhoogte', 'r', [.2, 1, .01], A('raster')],
    ['rBars', 'Maten', 'r', [1, 8, 1], () => P.asset === 'raster' && P.rMode === 'beat'],
    ['rRate', 'Frequentie', 'r', [1, 40, .5], () => P.asset === 'raster' && P.rMode === 'beat'],
    ['rMod', 'Strakheid', 'r', [0, 1, .01], () => P.asset === 'raster' && P.rMode === 'beat'],
    ['rEven', 'Gelijke lijndikte', 'b', 0, A('raster')],
    ['rBand', 'Veld markeren', 'b', 0, () => P.asset === 'raster' && P.rMode !== 'beat'],
    ['rBare', 'Enkel de lijnen', 'b', 0, A('raster')],
    ['apMode', 'Prikkel', 's', [['step', 'Stroomstap'], ['beat', 'Op de beat']], A('ap')],
    ['apI', 'Stroomsterkte', 'r', [2, 40, .5], A('ap')],
    ['apMs', 'Tijdvenster', 'r', [20, 1200, 5], A('ap')],
    ['apLW', 'Lijndikte', 'r', [.3, 8, .05], A('ap')],
    ['bpm', 'Tempo', 'r', [60, 180, 1], () => P.asset === 'ap' && P.apMode === 'beat'],
    ['sub', 'Pulsen per tel', 'r', [1, 8, 1], () => P.asset === 'ap' && P.apMode === 'beat'],
    ['apBare', 'Enkel de lijn', 'b', 0, A('ap')],
    ['aW', 'Breedte', 'r', [.1, 1, .005], () => P.asset !== 'neuron'],
    ['aH', 'Hoogte', 'r', [.05, 1, .005], () => P.asset !== 'neuron'],
    ['aPad', 'Marge', 'r', [0, .3, .005]],
  ];
  const ctl = ([k, l, t, x], i) => t === 'r' ? `<div class="row" data-i="${i}"><span class="lab">${l}</span><input type="range" data-k="${k}" min="${x[0]}" max="${x[1]}" step="${x[2]}"/></div>`
    : t === 's' ? `<div class="row" data-i="${i}"><span class="lab">${l}</span><div class="chips" data-g="${k}" style="flex:1">${x.map(([v, lb]) => `<button class="chip" data-v="${v}">${lb}</button>`).join('')}</div></div>`
    : `<div class="row" data-i="${i}"><span>${l}</span><button class="tog" data-t="${k}" aria-label="${l}"></button></div>`;
  const COLOURS = [['Mist', '#C0B5AF', 1], ['Rec', '#F54E00', 1], ['Morning', '#A8B8BE', 1], ['Static', '#807C7B', 1], ['Afterhours', '#2E2420', 0], ['Night Bus', '#1B2B37', 0]];   // 1 = light line → dark preview
  const PREVIEW_DARK = '#2E2420', PREVIEW_LIGHT = '#e9e7e3';

  if (!localStorage.getItem('anemoia-specimen-simple8') || !ELEMENTS.some(e => e[0] === P.asset)) {
    Object.assign(P, { asset: 'neuron', canvas: '3000x3000', ink: '#C0B5AF', line: '#C0B5AF', accent: '#C0B5AF', bg: PREVIEW_DARK, bgClear: true, aText: false, compLabels: false, scalebar: false, rBare: false, rMode: 'circuit', rTick: 5, rTickH: .8, apBare: false, axMatch: true, apLW: 5, inkW: 1.6, pngScale: '1' });
    localStorage.setItem('anemoia-specimen-simple8', '1'); save();
  }

  const el = document.createElement('div'); el.className = 'sx';
  el.innerHTML = `
    <div><h3 style="color:#C0B5AF;margin-bottom:4px">Grafische elementen</h3><span class="hint">Losse beeldelementen om te downloaden en in je eigen ontwerp te plaatsen. Achtergrond standaard transparant.</span></div>
    <div><h3>Element</h3><div class="chips" data-g="asset">${ELEMENTS.map(([v, l]) => `<button class="chip" data-v="${v}">${l}</button>`).join('')}</div></div>
    <div><h3>Kleur</h3><div class="sws">${COLOURS.map(([n, c, light], i) => `<button class="sw" data-c="${i}" title="${n}" aria-label="${n}" style="--bg:${light ? PREVIEW_DARK : PREVIEW_LIGHT};--fg:${c}"></button>`).join('')}</div></div>
    <div><h3>Instellingen</h3>
      <div class="row" data-show="cell"><span class="lab">Cel</span><button class="chip" id="sxPrev" aria-label="Vorige cel">←</button><span class="hint" id="sxCell" style="flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><button class="chip" id="sxNext" aria-label="Volgende cel">→</button></div>
      ${SETTINGS.map(ctl).join('')}
      <div class="row" style="margin-top:14px"><span>Transparante achtergrond</span><button class="tog" data-t="bgClear" aria-label="Transparante achtergrond"></button></div>
      <div class="row"><span>Bronvermelding erbij</span><button class="tog" data-t="aText" aria-label="Bronvermelding erbij"></button></div>
    </div>
    <div class="foot"><button class="go" id="sxSvg">Download SVG</button><button class="go alt" id="sxPng">Download PNG</button>
      <span class="hint">SVG blijft scherp op elk formaat en is bewerkbaar in Illustrator of Figma. Echte neuronen van NeuroMorpho.Org (CC BY 4.0).</span></div>`;
  app.insertBefore(el, app.firstChild);

  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
  const colourIdx = () => COLOURS.findIndex(c => c[1].toLowerCase() === String(P.ink).toLowerCase());
  function preview() {   // stage tone contrasts with the line colour, so a transparent element stays visible
    const c = COLOURS[colourIdx()], dark = !c || c[2];
    const tone = dark ? '#3a2f2a' : PREVIEW_LIGHT;
    document.getElementById('stage').style.background = app.style.background = tone; app.style.setProperty('--bg', tone);
  }
  function sync() {
    qa('[data-g]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', P[g.dataset.g] === b.dataset.v)));
    const ci = colourIdx(); qa('[data-c]').forEach(b => b.classList.toggle('on', +b.dataset.c === ci));
    qa('[data-t]').forEach(b => b.classList.toggle('on', !!P[b.dataset.t]));
    qa('[data-i]').forEach(r => { const f = SETTINGS[+r.dataset.i][4]; r.hidden = f ? !f() : false; });
    q('[data-show="cell"]').hidden = !(P.asset === 'neuron' || (P.asset === 'raster' && P.rMode === 'cell'));
    qa('input[data-k]').forEach(r => { r.value = P[r.dataset.k]; });
    const n = (window.NEURONS || []).find(n => n.key === P.cell); q('#sxCell').textContent = n ? n.title : '';
    preview();
  }
  el.addEventListener('click', e => {
    const v = e.target.closest('[data-v]'); if (v) { const g = v.closest('[data-g]').dataset.g;
      if (g === 'asset') { const E = ELEMENTS.find(x => x[0] === v.dataset.v); setP('asset', E[0]); setP('canvas', E[2]); fitSoon(); } else setP(g, v.dataset.v);
      sync(); return; }
    const c = e.target.closest('[data-c]'); if (c) { const [, col, light] = COLOURS[+c.dataset.c]; setP('ink', col); setP('line', col); setP('accent', col); setP('bg', light ? PREVIEW_DARK : PREVIEW_LIGHT); sync(); return; }
    const t = e.target.closest('[data-t]'); if (t) { setP(t.dataset.t, !P[t.dataset.t]); sync(); return; }
  });
  el.addEventListener('input', e => { const k = e.target.dataset.k; if (k) setP(k, e.target.value); });
  q('#sxPrev').onclick = () => { stepCell(-1); sync(); };
  q('#sxNext').onclick = () => { stepCell(1); sync(); };
  q('#sxPng').onclick = () => exportPNG();
  q('#sxSvg').onclick = () => exportSVG();
  const fit = () => window.HTY && HTY.canvas && HTY.canvas.fit();
  const fitSoon = () => { requestAnimationFrame(fit); setTimeout(fit, 250); };
  setP('canvas', (ELEMENTS.find(x => x[0] === P.asset) || ELEMENTS[0])[2]); sync(); fitSoon(); setTimeout(fit, 800);
})();
