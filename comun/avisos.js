/* Avisos comunes de las apps Tribu (no bloquean el trabajo):
   1. "Hay una versi\u00f3n nueva": revisa cada pocos minutos si la p\u00e1gina publicada cambi\u00f3 y ofrece recargar.
   2. "Sin conexi\u00f3n": avisa cuando se pierde internet o el servidor no responde, y cuando vuelve.
   Se carga en el <head> antes de las dem\u00e1s librer\u00edas, para poder notar las fallas de red de cualquier petici\u00f3n. */
/* 3. Transici\u00f3n leve al pasar de una app o m\u00f3dulo a otro: View Transitions entre p\u00e1ginas (navegadores recientes)
      y, donde no existe, un fundido corto. No se usa si la persona pidi\u00f3 reducir el movimiento. */
/* Pestañas siempre: toda página de las apps se abre dentro de /pestanas/ (cada pestaña es una página). En celulares no, por el espacio. */
(function () {
  try {
    if (window.top !== window || !/^https?:$/.test(location.protocol) || /^\/pestanas\//.test(location.pathname)) return;
    // Celular (también acostado o en «modo escritorio»): la página sola, sin el menú lateral ni la barra de pestañas
    if ((window.matchMedia && (matchMedia('(max-width: 700px)').matches || (matchMedia('(pointer: coarse)').matches && matchMedia('(max-height: 500px)').matches))) || /Mobi|iPhone|iPod|Android.*Mobile|Opera Mini/i.test(navigator.userAgent)) return;
    location.replace('/pestanas/?abrir=' + encodeURIComponent(location.pathname + location.search + location.hash));
  } catch (e) {}
})();
/* 0. Bot\u00f3n para volver (\u2190 Apps / \u2190 Inicio), igual en todas las apps: clase tb-volver con un c\u00edrculo y la flecha */
(function () {
  try {
    if (document.getElementById('tbVolverCss')) return;
    var st = document.createElement('style'); st.id = 'tbVolverCss';
    st.textContent = '.tb-volver{display:inline-flex;align-items:center;gap:9px;padding:5px 15px 5px 5px;border-radius:999px;background:#fff;border:1px solid rgba(16,24,40,.10);color:var(--azul,#2F4A12);font-family:inherit;font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.06);transition:box-shadow .15s,border-color .15s}.tb-volver .tb-fl{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--azul,#2F4A12);color:#fff;transition:transform .15s}.tb-volver .tb-fl svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.tb-volver:hover{border-color:var(--azul,#2F4A12);box-shadow:0 4px 14px rgba(16,24,40,.12);text-decoration:none}.tb-volver:hover .tb-fl{transform:translateX(-3px)}.tb-volver:focus-visible{outline:2px solid var(--verde,#94D32C);outline-offset:2px}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();
(function () {
  try {
    if (window.__transicionTribu) return; window.__transicionTribu = true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var css = '@view-transition{navigation:auto}' +
      '::view-transition-old(root){animation:110ms ease-out both tribuSale}' +
      '::view-transition-new(root){animation:170ms ease-out both tribuEntra}' +
      '@keyframes tribuSale{to{opacity:0}}@keyframes tribuEntra{from{opacity:0;transform:translateY(6px)}}' +
      '@keyframes tribuFundido{from{opacity:0}}';
    if (!('startViewTransition' in document)) css += 'body{animation:tribuFundido 160ms ease-out}';
    var st = document.createElement('style'); st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();
(function () {
  if (window.__avisosTribu) return; window.__avisosTribu = true;
  var CADA_MS = 3 * 60 * 1000, POSPONER_MS = 30 * 60 * 1000;
  var base = null, pospuesto = 0, fallos = 0, caido = false, elVer = null, elRed = null;

  function hash(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return h; }
  function url() { return location.href.split('#')[0]; }
  var fetchOriginal = window.fetch ? window.fetch.bind(window) : null;

  function estilos() {
    if (document.getElementById('avisosTribuCss')) return;
    var s = document.createElement('style'); s.id = 'avisosTribuCss';
    s.textContent =
      '.avt-red{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:8px;align-items:center;' +
      'max-width:calc(100vw - 24px);padding:8px 14px;border-radius:999px;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.18);pointer-events:none}' +
      '.avt-red.mal{background:#B42318;color:#fff}.avt-red.ok{background:#1B7F45;color:#fff}' +
      '.avt-ver{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:min(420px,calc(100vw - 28px));' +
      'padding:12px 14px;border-radius:14px;background:#1D2939;color:#fff;font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.25)}' +
      '.avt-ver b{display:block;font-size:15px}.avt-ver span{flex:1;min-width:180px}' +
      '.avt-ver button{font:600 14px system-ui,-apple-system,"Segoe UI",sans-serif;border-radius:10px;padding:8px 12px;cursor:pointer;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff}' +
      '.avt-ver button.pri{background:#fff;color:#1D2939;border-color:#fff}' +
      '@media print{.avt-red,.avt-ver{display:none!important}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function listo(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  // ---------- Conexi\u00f3n ----------
  function mostrarRed(mal) {
    listo(function () {
      estilos();
      if (!elRed) { elRed = document.createElement('div'); elRed.setAttribute('role', 'status'); elRed.setAttribute('aria-live', 'polite'); document.body.appendChild(elRed); }
      clearTimeout(elRed._t);
      if (mal) { elRed.className = 'avt-red mal'; elRed.textContent = '\u26a0 Sin conexi\u00f3n: lo que hagas ahora puede no guardarse. Espera a recuperar la se\u00f1al.'; elRed.hidden = false; }
      else { elRed.className = 'avt-red ok'; elRed.textContent = '\u2713 Conexi\u00f3n recuperada'; elRed.hidden = false; elRed._t = setTimeout(function () { elRed.hidden = true; }, 3500); }
    });
  }
  function caer() { if (!caido) { caido = true; mostrarRed(true); } }
  function volver() { fallos = 0; if (caido) { caido = false; mostrarRed(false); } }
  window.addEventListener('offline', caer);
  window.addEventListener('online', function () { volver(); revisarVersion(); });
  if (navigator.onLine === false) caer();
  // Peticiones que fallan por red (con se\u00f1al "llena" pero sin internet real): dos seguidas = sin conexi\u00f3n
  if (fetchOriginal) {
    window.fetch = function () {
      return fetchOriginal.apply(null, arguments).then(function (r) { if (caido || fallos) volver(); return r; },
        function (e) { if (e && e.name === 'TypeError') { fallos++; if (fallos >= 2 || navigator.onLine === false) caer(); } throw e; });
    };
  }

  // ---------- Versi\u00f3n nueva ----------
  function mostrarVersion() {
    if (/\/logistica\//.test(location.pathname)) return;     // Log\u00edstica se actualiza sola una vez al d\u00eda, al iniciar el d\u00eda
    if (elVer || Date.now() < pospuesto) return;
    listo(function () {
      estilos();
      elVer = document.createElement('div'); elVer.className = 'avt-ver'; elVer.setAttribute('role', 'status');
      elVer.innerHTML = '<span><b>Hay una versi\u00f3n nueva de la app</b>Termina lo que est\u00e1s haciendo y actualiza cuando puedas.</span>' +
        '<button type="button" class="pri" data-avt="recargar">Actualizar</button><button type="button" data-avt="luego">M\u00e1s tarde</button>';
      elVer.addEventListener('click', function (ev) {
        var a = ev.target && ev.target.getAttribute('data-avt');
        if (a === 'recargar') location.reload();
        if (a === 'luego') { pospuesto = Date.now() + POSPONER_MS; elVer.remove(); elVer = null; }
      });
      document.body.appendChild(elVer);
    });
  }
  // Huella de la versi\u00f3n: el c\u00f3digo de los <script> internos de la p\u00e1gina (no cambia mientras se usa la app).
  // Se compara la p\u00e1gina que est\u00e1 abierta con la publicada, as\u00ed tambi\u00e9n se nota cuando el navegador abri\u00f3 una copia vieja.
  function huella(doc) { var t = ''; var ss = doc.querySelectorAll('script:not([src])'); for (var i = 0; i < ss.length; i++) t += ss[i].textContent; return hash(t); }
  function revisarVersion() {
    if (!fetchOriginal || navigator.onLine === false || document.visibilityState === 'hidden') return;
    if (base === null) { if (!document.body) return; base = huella(document); }
    fetchOriginal(url(), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (t) {
      if (t == null) return;
      var h = huella(new DOMParser().parseFromString(t, 'text/html'));
      if (h !== base) mostrarVersion();
    }).catch(function () {});
  }
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    listo(function () { base = huella(document); setTimeout(revisarVersion, 4000); });     // la huella se toma apenas carga la p\u00e1gina, antes de que el c\u00f3digo agregue nada
    setInterval(revisarVersion, CADA_MS);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') revisarVersion(); });
  }
})();
