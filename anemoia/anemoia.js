/* ANEMOIA · shared helper for the four (separate) Anemoia tools — ANEMOIA.toast(msg). Load after shared/tool-ui.js. */
(function (g) {
  let tt = 0;
  function toast(msg, ms = 1800) {
    let el = document.querySelector('.an-toast');
    if (!el) { const host = document.querySelector('.hty-stage') || document.body; host.insertAdjacentHTML('beforeend', '<div class="an-toast"><span class="pill ok"><span class="d"></span><span class="m"></span></span></div>'); el = host.querySelector('.an-toast'); }
    el.querySelector('.m').textContent = msg; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), ms);
  }
  g.ANEMOIA = { toast };
})(window);
