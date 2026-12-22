/* Photography (Soft Focus) · simple mode (?simple): photo → look → strength → crop → download.
   Drives the full tool through its own P / LOOKS / set / render / layout / exportImage / hold. */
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
  let strength = 1;

  const el = document.createElement('div'); el.className = 'sx';
  el.innerHTML = `
    <div><h3>Foto</h3><button class="pick" id="sxPick" style="width:100%"><span><b>Kies een foto</b><span class="hint">of sleep hem naar het beeld</span></span></button></div>
    <div><h3>Look</h3><div class="chips" id="sxLooks">${Object.keys(LOOKS).map(n => `<button class="chip" data-look="${n}">${NAMES[n] || n}</button>`).join('')}</div></div>
    <div><h3>Sterkte</h3><div class="row"><input type="range" id="sxStr" min=".3" max="1.6" step=".01" value="1" aria-label="Sterkte"/></div></div>
    <div><h3>Uitsnede</h3><div class="chips" id="sxCrop">${CROPS.map(([v, l]) => `<button class="chip" data-crop="${v}">${l}</button>`).join('')}</div></div>
    <div class="foot"><button class="go alt" id="sxCmp">Houd vast om te vergelijken</button><button class="go" id="sxDl">Download</button>
      <span class="hint">Het beeld is wazig, het oppervlak is scherp. Zet tekst en logo er pas daarna op.</span></div>`;
  app.insertBefore(el, app.firstChild);
  const q = s => el.querySelector(s);

  function applyLook(name) {
    lookName = name; const L = LOOKS[name];
    for (const k of Object.keys(L)) P[k] = STRENGTH_KEYS.includes(k) ? Math.min(1, L[k] * strength) : L[k];
    save(); render(); sync();
  }
  function sync() {
    el.querySelectorAll('[data-look]').forEach(b => b.classList.toggle('on', b.dataset.look === lookName));
    el.querySelectorAll('[data-crop]').forEach(b => b.classList.toggle('on', b.dataset.crop === P.aspect));
  }
  q('#sxPick').onclick = () => document.getElementById('file').click();
  q('#sxLooks').onclick = e => { const b = e.target.closest('[data-look]'); if (b) applyLook(b.dataset.look); };
  q('#sxStr').oninput = e => { strength = +e.target.value; applyLook(LOOKS[lookName] ? lookName : 'Soft club'); };
  q('#sxCrop').onclick = e => { const b = e.target.closest('[data-crop]'); if (b) { set('aspect', b.dataset.crop); sync(); } };
  q('#sxDl').onclick = () => exportImage();
  const cmp = q('#sxCmp');
  cmp.addEventListener('pointerdown', () => hold(true));
  ['pointerup', 'pointerleave'].forEach(ev => cmp.addEventListener(ev, () => showSrc && hold(false)));
  if (!LOOKS[lookName]) applyLook('Soft club'); else sync();
  setTimeout(() => dispatchEvent(new Event('resize')), 250);
})();
