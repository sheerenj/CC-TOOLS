/* Photography (Soft Focus) · simple mode (?simple): photo → look → strength → fine-tune → crop → download.
   Drives the full tool through its own P / LOOKS / SPEC / set / render / exportImage / hold. */
(() => {
  if (!new URLSearchParams(location.search).has('simple')) return;
  const app = document.querySelector('.hty');
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../simple.css'; document.head.appendChild(css);
  app.classList.add('sx-on');
  // portal mode: no wheel-zoom or space-pan on the canvas. Scrolling scrolls the page, the image always fits.
  addEventListener('wheel', e => e.stopImmediatePropagation(), { capture: true });
  addEventListener('keydown', e => { if (e.code === 'Space') e.stopImmediatePropagation(); }, { capture: true });
  let rf; addEventListener('resize', () => { clearTimeout(rf); rf = setTimeout(() => window.HTY && HTY.canvas && HTY.canvas.fit(), 120); });

  const NAMES = { 'Soft club': 'Soft club', 'Clean defocus': 'Zacht', 'Night bus': 'Nachtbus', 'Sleeve scan': 'Hoes-scan', 'Haze': 'Waas', 'Disposable': 'Wegwerpcamera' };
  const CROPS = [['image', 'Origineel'], ['4:5', 'Post'], ['9:16', 'Story'], ['1:1', 'Vierkant'], ['16:9', 'Breed']];
  const STRENGTH_KEYS = ['defocus', 'smear', 'glow', 'halation', 'mist', 'grain', 'dust'];
  // fine-tune groups: [title, open?, [[key, label]…]]  (ranges come from the tool's own SPEC)
  const GROUPS = [
    ['Lens', true, [['defocus', 'Onscherpte'], ['bokeh', 'Bokeh'], ['edge', 'Rand van de lichtbollen'], ['smear', 'Bewegingsonscherpte'], ['angle', 'Richting']]],
    ['Licht', false, [['glow', 'Gloed'], ['halation', 'Rode halo'], ['mist', 'Waas']]],
    ['Film', false, [['grain', 'Korrel'], ['grainSize', 'Korrelgrootte'], ['grainColor', 'Kleurkorrel'], ['dust', 'Stof'], ['paper', 'Papiertextuur']]],
    ['Kleur', false, [['fade', 'Vervaagde zwarten'], ['contrast', 'Contrast'], ['sat', 'Verzadiging'], ['warmth', 'Warmte'], ['vignette', 'Vignet'], ['fringe', 'Kleurrand']]],
  ];
  let strength = 1, base = LOOKS[lookName] ? lookName : 'Soft club';

  const slider = ([k, l]) => { const s = SPEC[k]; return `<label class="sl"><span class="sl-t"><span>${l}</span><output data-o="${k}"></output></span><input type="range" data-k="${k}" min="${s.min}" max="${s.max}" step="${s.st}"/></label>`; };
  const el = document.createElement('div'); el.className = 'sx';
  el.innerHTML = `
    <div><h3>Foto</h3><button class="pick" id="sxPick" style="width:100%"><span><b>Kies een foto</b><span class="hint">of sleep hem naar het beeld</span></span></button></div>
    <div><h3>Look</h3><div class="chips" id="sxLooks">${Object.keys(LOOKS).map(n => `<button class="chip" data-look="${n}">${NAMES[n] || n}</button>`).join('')}</div></div>
    <div><h3>Sterkte van de look</h3><div class="row"><input type="range" id="sxStr" min=".3" max="1.6" step=".01" value="1" aria-label="Sterkte"/></div></div>
    <div class="acc">${GROUPS.map(([t, open, items]) => `<details${open ? ' open' : ''}><summary>${t}</summary><div class="acc-b">${items.map(slider).join('')}</div></details>`).join('')}</div>
    <div><h3>Uitsnede</h3><div class="chips" id="sxCrop">${CROPS.map(([v, l]) => `<button class="chip" data-crop="${v}">${l}</button>`).join('')}</div>
      <div id="sxPos" style="margin-top:10px">${slider(['focusX', 'Positie horizontaal'])}${slider(['focusY', 'Positie verticaal'])}</div></div>
    <div><h3>Export</h3>
      <div class="row"><span class="lab">Grootte</span><div class="chips" data-g="scale" style="flex:1"><button class="chip" data-v="1">1080</button><button class="chip" data-v="2">2160</button><button class="chip" data-v="src">Origineel</button></div></div>
      <div class="row"><span class="lab">Bestand</span><div class="chips" data-g="fmt" style="flex:1"><button class="chip" data-v="png">PNG</button><button class="chip" data-v="jpg">JPG</button></div></div></div>
    <div class="foot"><button class="go alt" id="sxCmp">Houd vast om te vergelijken</button><button class="go" id="sxDl">Download</button>
      <span class="hint">Het beeld is wazig, het oppervlak is scherp. Zet tekst en logo er pas daarna op.</span></div>`;
  app.insertBefore(el, app.firstChild);
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
  const show = (k, v) => { const s = SPEC[k]; return s.max <= 1 && s.min >= -1 ? Math.round(v * 100) : Math.round(v * 10) / 10; };

  function applyLook(name) {
    base = name; lookName = name; const L = LOOKS[name];
    for (const k of Object.keys(L)) P[k] = STRENGTH_KEYS.includes(k) ? Math.min(1, L[k] * strength) : L[k];
    save(); render(); sync();
  }
  function sync() {
    qa('[data-look]').forEach(b => b.classList.toggle('on', b.dataset.look === lookName));
    qa('[data-crop]').forEach(b => b.classList.toggle('on', b.dataset.crop === P.aspect));
    qa('[data-g]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', String(P[g.dataset.g]) === b.dataset.v)));
    qa('input[data-k]').forEach(r => { r.value = P[r.dataset.k]; const o = q(`[data-o="${r.dataset.k}"]`); if (o) o.textContent = show(r.dataset.k, P[r.dataset.k]); });
    q('#sxPos').hidden = P.aspect === 'image';
  }
  q('#sxPick').onclick = () => document.getElementById('file').click();
  q('#sxLooks').onclick = e => { const b = e.target.closest('[data-look]'); if (b) applyLook(b.dataset.look); };
  q('#sxStr').oninput = e => { strength = +e.target.value; applyLook(base); };
  q('#sxCrop').onclick = e => { const b = e.target.closest('[data-crop]'); if (b) { set('aspect', b.dataset.crop); sync(); } };
  el.addEventListener('click', e => { const v = e.target.closest('[data-v]'); if (v) { set(v.closest('[data-g]').dataset.g, v.dataset.v); sync(); } });
  el.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; set(k, +e.target.value);
    const o = q(`[data-o="${k}"]`); if (o) o.textContent = show(k, P[k]);
    qa('[data-look]').forEach(b => b.classList.toggle('on', b.dataset.look === lookName)); });
  el.addEventListener('dblclick', e => { const k = e.target.dataset.k; if (!k) return; const d = (LOOKS[base] || {})[k] ?? DEFAULTS[k]; set(k, d); sync(); });   // double-click a slider: back to the look's value
  q('#sxDl').onclick = () => exportImage();
  const cmp = q('#sxCmp');
  cmp.addEventListener('pointerdown', () => hold(true));
  ['pointerup', 'pointerleave'].forEach(ev => cmp.addEventListener(ev, () => showSrc && hold(false)));
  if (!LOOKS[lookName] && lookName !== 'custom') applyLook('Soft club'); else sync();
  setTimeout(() => dispatchEvent(new Event('resize')), 250);
})();
