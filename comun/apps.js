/* Accesos a las otras apps de Tribu en el encabezado, seg\u00fan los permisos de cada persona.
   Se incluye con <script src="../comun/apps.js" defer></script> (ruta relativa a cada p\u00e1gina).
   Rellena cada <nav class="apps"> de la p\u00e1gina; no crea su propio cliente de Supabase:
   usa la sesi\u00f3n que la app ya guard\u00f3 en este navegador. */
(function () {
  'use strict';
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co';
  var KEY_SB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v';
  var CLAVE_SESION = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  var CLAVE_CACHE = 'tribu-mis-apps';
  var yo = document.currentScript;
  if (!yo) return;
  var base = new URL('../', yo.src);   // ra\u00edz del sitio (la carpeta que contiene comun/)
  // conservar la posición de desplazamiento cuando la página vuelve a dibujar su contenido
  if (!window.__tribuScroll) { var sc = document.createElement('script'); sc.src = new URL('comun/scroll.js', base).href; document.head.appendChild(sc); }

  /* Tribu se puede instalar como app en Chrome: manifiesto y service worker (sin caché) en la raíz del sitio.
     La app instalada abre /pestanas/, donde cada pestaña es una página de las apps. */
  try {
    if (!document.querySelector('link[rel="manifest"]')) { var mf = document.createElement('link'); mf.rel = 'manifest'; mf.href = new URL('manifest.webmanifest', base).href; document.head.appendChild(mf); }
    if (!document.querySelector('meta[name="theme-color"]')) { var tc = document.createElement('meta'); tc.name = 'theme-color'; tc.content = '#25332A'; document.head.appendChild(tc); }
    if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register(new URL('sw.js', base).href, { scope: base.pathname }).catch(function () {});
  } catch (e) {}
  // Dentro de las pestañas de la app: Ctrl+clic, clic con la rueda y los enlaces que se abren aparte crean otra pestaña (no otra ventana)
  // Pestañas siempre (también en las páginas que no cargan avisos.js): fuera de las pestañas, la página se abre dentro de ellas
  try { if (window.top === window && /^https?:$/.test(location.protocol) && !/^\/pestanas\//.test(location.pathname) && !((window.matchMedia && (matchMedia('(max-width: 700px)').matches || (matchMedia('(pointer: coarse)').matches && matchMedia('(max-height: 500px)').matches))) || /Mobi|iPhone|iPod|Android.*Mobile|Opera Mini/i.test(navigator.userAgent)))
    location.replace('/pestanas/?abrir=' + encodeURIComponent(location.pathname + location.search + location.hash)); } catch (e) {}
  /* Encabezado fijo (Salir, usuario, rol…) y menú lateral de secciones fijo: no se van al desplazar la página (en pantallas de más de 700 px).
     El menú lateral queda justo debajo del encabezado y, si es más alto que la ventana, se desplaza por dentro. */
  (function fijos() {
    if ((window.matchMedia && (matchMedia('(max-width: 700px)').matches || (matchMedia('(pointer: coarse)').matches && matchMedia('(max-height: 500px)').matches))) || /Mobi|iPhone|iPod|Android.*Mobile|Opera Mini/i.test(navigator.userAgent)) return;
    var st = document.createElement('style');
    st.textContent = 'header.tribu-fijo{position:sticky!important;top:0!important;z-index:60!important}' +
      '.tribu-peg{top:calc(var(--tribu-enc,0px) + var(--tribu-lat-top,0px))!important}' +
      '.tribu-lat{max-height:calc(100vh - var(--tribu-enc,0px) - var(--tribu-lat-top,0px));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}';
    document.head.appendChild(st);
    // Lo que se pega arriba al desplazar (menús, paneles laterales, barras, títulos de tablas) baja a quedar debajo del encabezado
    var CAND = 'aside, nav, aside > *, [class*="lnw"], [class*="side"], [class*="tabs"], [class*="menu"], [class*="lat"], [class*="bar"], thead, thead th';
    function enDocumento(e) {   // ¿se pega al desplazar la página (no dentro de una caja con su propio desplazamiento)?
      for (var x = e.parentElement; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
        var o = getComputedStyle(x); if (/(auto|scroll|hidden)/.test(o.overflowY + o.overflowX)) return false; }
      return true;
    }
    function aplicar() {
      var h = null; [].some.call(document.querySelectorAll('header'), function (x) { var r = x.getBoundingClientRect(); if (x.offsetHeight > 30 && r.top + window.scrollY < 40 && enDocumento(x)) { h = x; return true; } });
      if (!h) return;
      h.classList.add('tribu-fijo');
      document.documentElement.style.setProperty('--tribu-enc', h.offsetHeight + 'px');
      [].forEach.call(document.querySelectorAll(CAND), function (e) {
        if (e.classList.contains('tribu-peg') || h.contains(e) || !e.offsetHeight) return;
        var cs = getComputedStyle(e); if (cs.position !== 'sticky' || cs.top === 'auto' || !enDocumento(e)) return;
        var t = parseFloat(cs.top) || 0; if (t > 40) return;
        e.style.setProperty('--tribu-lat-top', t + 'px'); e.classList.add('tribu-peg');
        if (e.offsetHeight >= 120 && e.tagName !== 'THEAD' && e.tagName !== 'TH') e.classList.add('tribu-lat');   // menú alto: se desplaza por dentro
      });
    }
    var pend = null; function luego() { if (pend) return; pend = setTimeout(function () { pend = null; aplicar(); }, 300); }
    function iniciar() { aplicar(); try { new MutationObserver(luego).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['hidden', 'class'] }); } catch (e) {}
      window.addEventListener('resize', luego); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  })();
  /* Accesos rápidos del inicio: cada página cuenta sus visitas por persona (en este navegador) */
  setTimeout(function () {
    try {
      var ruta = location.pathname.replace(/index\.html$/, ''), q = (location.search.match(/[?&]app=[^&]+/) || [''])[0].replace(/^&/, '?');
      if (/^\/(pestanas|encuesta)\//.test(ruta) || ruta === '/' || !/^https?:$/.test(location.protocol)) return;
      var ses = JSON.parse(localStorage.getItem('sb-qmtbjeexervjkmjflfnl-auth-token') || 'null'), uid = ses && ses.user && ses.user.id; if (!uid) return;
      var tit = (document.title || '').replace(/^\(\d+\+?\)\s*/, '').replace(/^Tribu\s*[·|\-–]\s*/, '').trim(); if (!tit || tit === 'Tribu') return;
      var k = 'tribu-visitas-' + uid, v = JSON.parse(localStorage.getItem(k) || '{}'), u = ruta + q, x = v[u] || { n:0 };
      x.n++; x.t = tit; x.f = Date.now(); v[u] = x;
      var l = Object.keys(v); if (l.length > 40) l.sort(function (a, b) { return v[a].f - v[b].f; }).slice(0, l.length - 40).forEach(function (z) { delete v[z]; });
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }, 4000);
  var enPestanas = false; try { enPestanas = window.parent !== window && window.parent.__tribuPestanas === true; } catch (e) {}
  if (enPestanas) {
    try { var ocu = document.createElement('style'); ocu.textContent = 'nav.apps{display:none!important}.solb{display:none!important}a.tb-volver[title="Volver a todas las apps"]{display:none!important}' +
      'header h1 img,header h1>a:has(>img){display:none!important}header h1>span,header h1>#hTitulo{border-left:0!important;padding-left:0!important;margin-left:0!important}.solav{left:16px!important}'; document.head.appendChild(ocu); } catch (e) {}   // en las pestañas los módulos están en el menú lateral
    var pedir = function (url, fondo) { window.parent.postMessage({ tribu: 'pestana', url: url, fondo: !!fondo }, location.origin); };
    var enlace = function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return null;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return null; } return u.origin === location.origin && !/^(javascript|mailto|tel):/i.test(a.getAttribute('href') || '') ? { a: a, u: u } : null; };
    document.addEventListener('click', function (e) { var l = enlace(e); if (!l) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || l.a.target === '_blank') { e.preventDefault(); e.stopPropagation(); pedir(l.u.href, (e.ctrlKey || e.metaKey) && !e.shiftKey); } }, true);
    document.addEventListener('auxclick', function (e) { if (e.button !== 1) return; var l = enlace(e); if (!l) return; e.preventDefault(); e.stopPropagation(); pedir(l.u.href, true); }, true);
    document.addEventListener('keydown', function (e) {   // atajos de las pestañas también cuando el foco está dentro de la página
      if (e.altKey && !e.ctrlKey && (/^([tTwW]|[1-9])$/.test(e.key) || (e.shiftKey && /^Arrow(Left|Right)$/.test(e.key)))) { e.preventDefault(); window.parent.postMessage({ tribu: 'tecla', key: e.key, shift: e.shiftKey }, location.origin); } });
  }

  var ICO = {
    apps: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    ventas: '<path d="M5 8h14l-1.2 12.2a1 1 0 01-1 .8H7.2a1 1 0 01-1-.8z"/><path d="M9 10V7a3 3 0 016 0v3"/>',
    b2b: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    produccion: '<path d="M3 21V10l6 4V10l6 4V5h6v16z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    logistica: '<path d="M1 7h13v10H1zM14 10h4l3 3v4h-7"/><circle cx="5.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    servicio: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19a3 3 0 01-3 3h-3"/>',
    contabilidad: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
    talento: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0114 0"/><path d="M17 11a3 3 0 100-6M22 21a6 6 0 00-5-5.9"/>',
    gestion: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.4"/><path d="M5.5 16.5a3.5 3.5 0 017 0M15 10h3M15 14h3"/>',
    compras: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a1 1 0 001 .8h9.7a1 1 0 001-.8L21 7H6"/>',
    politicas: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 12h6M10 16h6"/><path d="M4 7v14h3"/>',
    calidad: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 13l2 2 4-4"/>',
    mercadeo: '<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1z"/><path d="M15 9a3 3 0 010 6M18 6a7 7 0 010 12"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0110-5.5"/><path d="M15 14.5l3-1.5 3 1.5v2.5c0 2-1.4 3.3-3 4-1.6-.7-3-2-3-4z"/>'
  };
  // Mismo orden del inicio: Producci\u00f3n, Ventas, B2B, Log\u00edstica, Servicio al cliente, Contabilidad; Usuarios al final
  var APPS = [
    ['apps', '', 'Apps', 'Ir a la app principal'],
    ['produccion', 'produccion/', 'Producci\u00f3n', 'Ir a la app de Producci\u00f3n'],
    ['ventas', 'ventas/', 'Ventas', 'Ir a la app de Ventas'],
    ['b2b', 'b2b/', 'B2B', 'Ir a B2B'],
    ['logistica', 'logistica/', 'Log\u00edstica', 'Ir a la app de Log\u00edstica'],
    ['servicio', 'servicio/', 'Servicio', 'Ir a la app de Servicio al cliente'],
    ['contabilidad', 'logistica/?app=contabilidad', 'Contabilidad', 'Ir a Contabilidad'],
    ['compras', 'compras/', 'Compras', 'Ir a Compras'],
    ['calidad', 'calidad/', 'Calidad', 'Ir a Calidad'],
    ['mercadeo', 'mercadeo/', 'Mercadeo', 'Ir a Mercadeo'],
    ['gestion', 'gestion/', 'Gesti\u00f3n Humana (anterior)', 'Ir a la versi\u00f3n anterior de Gesti\u00f3n Humana'],
    ['talento', 'talento/', 'Talento humano', 'Ir a Talento humano'],
    ['usuarios', 'usuarios/', 'Usuarios', 'Usuarios, roles y permisos']
  ];

  // \u00bfEn qu\u00e9 app estamos y es su p\u00e1gina principal?
  var rel = decodeURI(location.pathname).slice(decodeURI(base.pathname).length).replace(/index\.html$/, '');
  var partes = rel.split('/').filter(Boolean);
  var actual = partes[0] || 'inicio';
  var esRaiz = partes.length <= 1;
  if (actual === 'logistica' && /[?&]app=b2b\b/.test(location.search)) { actual = 'b2b'; esRaiz = false; }
  if (actual === 'logistica' && /[?&]app=contabilidad\b/.test(location.search)) actual = 'contabilidad';

  // Mientras llegan los permisos no se muestran accesos que la persona quiz\u00e1 no tenga
  var est = document.createElement('style');
  est.textContent = 'nav.apps:not([data-apps]){visibility:hidden}nav.apps[data-apps="0"]{display:none!important}' +
    'nav.apps a[data-app]{color:var(--ac)!important;background:var(--af)!important;border-color:transparent!important}' +
    'nav.apps a[data-app]:hover{border-color:var(--ac)!important;background:#fff!important}nav.apps a[data-app] svg{stroke:currentColor}' +
    'nav.apps a[data-app=apps]{--ac:#25332A;--af:#DEF5C3}nav.apps a[data-app=usuarios]{--ac:#52525B;--af:#EAEAEC}nav.apps a[data-app=produccion]{--ac:#B34400;--af:#FFE0CF}' +
    'nav.apps a[data-app=ventas]{--ac:#106E20;--af:#D6F3D5}nav.apps a[data-app=b2b]{--ac:#0B6E8A;--af:#D2F1F8}nav.apps a[data-app=logistica]{--ac:#145EC1;--af:#D5EBFF}nav.apps a[data-app=servicio]{--ac:#985700;--af:#FFE5B5}nav.apps a[data-app=talento]{--ac:#7945AB;--af:#F1E2FF}nav.apps a[data-app=contabilidad]{--ac:#362E7E;--af:#E3E6FF}nav.apps a[data-app=gestion]{--ac:#7945AB;--af:#F1E2FF}nav.apps a[data-app=mercadeo]{--ac:#B0288F;--af:#FFDDF4}nav.apps a[data-app=compras]{--ac:#96173A;--af:#FFDDE1}nav.apps a[data-app=calidad]{--ac:#007472;--af:#C4F5F2}nav.apps a[data-app=politicas]{--ac:#25332A;--af:#E9F6D6}' +
    'nav.apps.apps-ico a{gap:0!important;padding:8px!important}nav.apps.apps-ico a span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
  document.head.appendChild(est);

  function pintar(ok) {
    var navs = document.querySelectorAll('nav.apps');
    var lista = APPS.filter(function (a) {
      var k = a[0];
      if (actual === 'inicio') return k === 'usuarios' && ok.usuarios;   // en el inicio las apps ya est\u00e1n en las tarjetas
      if (k === 'apps') return true;
      if (k === actual && esRaiz) return false;
      if (k === 'talento') return !!(ok.talento !== undefined ? ok.talento : ok.gestion);   // Talento humano: permiso gestion.acceso
      return !!ok[k];   // gestion = app anterior de Gesti\u00f3n Humana (solo coordinaci\u00f3n)
    });
    if (lista.length === 1 && lista[0][0] === 'apps') lista = [];   // sin otras apps, el acceso al inicio no aporta
    navs.forEach(function (nav) {
      nav.innerHTML = lista.map(function (a) {
        var u = new URL(a[1], base);
        return '<a data-app="' + a[0] + '" href="' + u.pathname + u.search + '" title="' + a[3] + '"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' +
          ICO[a[0]] + '</svg> <span>' + a[2] + '</span></a>';
      }).join('');
      nav.setAttribute('data-apps', lista.length ? '1' : '0');
    });
  }
  function mostrarFijos() {   // sin permisos (sin sesi\u00f3n o sin conexi\u00f3n): se dejan los accesos que trae la p\u00e1gina
    document.querySelectorAll('nav.apps:not([data-apps])').forEach(function (n) { n.setAttribute('data-apps', 'fijo'); });
  }
  function sesion() {
    try { var s = JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null'); return s && s.access_token ? s : null; } catch (e) { return null; }
  }

  var intentos = 0, listo = false, ultimoUsuario = null;
  function cargar() {
    var s = sesion();
    if (!s) { if (++intentos < 90) setTimeout(cargar, 2000); else mostrarFijos(); return; }
    var uid = s.user && s.user.id;
    try {   // lo \u00faltimo que se supo de esta persona se muestra de inmediato
      var c = JSON.parse(sessionStorage.getItem(CLAVE_CACHE) || 'null');
      if (c && c.uid === uid && !listo) pintar(c.ok);
    } catch (e) {}
    fetch(URL_SB + '/rest/v1/rpc/mis_apps', {
      method: 'POST',
      headers: { apikey: KEY_SB, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }).then(function (ok) {
      if (!ok) throw new Error('vac\u00edo');
      listo = true; ultimoUsuario = uid; pintar(ok);
      try { sessionStorage.setItem(CLAVE_CACHE, JSON.stringify({ uid: uid, ok: ok })); } catch (e) {}
    }).catch(function () {
      // token vencido (la app lo renueva sola) o sin conexi\u00f3n: se reintenta
      if (++intentos < 90) setTimeout(cargar, 3000); else mostrarFijos();
    });
  }
  function iniciar() {
    if (!document.querySelector('nav.apps')) return;
    setTimeout(function () { if (!listo) mostrarFijos(); }, 8000);
    cargar();
    // Si cambia la persona (sale y entra otra), se vuelven a revisar los permisos
    setInterval(function () {
      var s = sesion(), uid = s && s.user && s.user.id;
      if (listo && uid && uid !== ultimoUsuario) { listo = false; intentos = 0; cargar(); }
    }, 5000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

/* Modo prueba del coordinador ("ver la app como" otro rol): aviso fijo en todas las páginas con el botón para volver a su rol */
(function () {
  'use strict';
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co', KEY_SB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v';
  var ROLES = { logistica: 'Logística', despachos: 'Auxiliar de empaque', domiciliario: 'Domiciliario', asesor: 'Asesor comercial', servicio: 'Servicio al cliente',
    mercaderista: 'Mercaderista', coordinador_b2b: 'Coordinador B2B', contable: 'Auxiliar contable', contadora: 'Contadora', lider_produccion: 'Líder de producción', compras: 'Compras',
    supervisor_produccion: 'Supervisor de producción', operario_produccion: 'Operario de producción', calidad: 'Calidad', coord_administrativa: 'Coordinadora administrativa' };
  function sesion() { try { var s = JSON.parse(localStorage.getItem('sb-qmtbjeexervjkmjflfnl-auth-token') || 'null'); return s && s.access_token ? s : null; } catch (e) { return null; } }
  function rpc(n, body) { var s = sesion(); return fetch(URL_SB + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: KEY_SB, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
    .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }); }
  var intentos = 0;
  function revisar() {
    if (!sesion()) { if (++intentos < 30) setTimeout(revisar, 2000); return; }
    rpc('ver_como_estado').then(function (e) {
      if (!e || !e.rol || document.getElementById('tbPrueba')) return;
      var st = document.createElement('style');
      st.textContent = '#tbPrueba{position:fixed;right:12px;bottom:12px;z-index:2147482000;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);' +
        'padding:5px 6px 5px 12px;border-radius:999px;background:rgba(60,58,55,.82);color:#fff;font:500 12px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:.85;backdrop-filter:blur(4px)}' +
        '#tbPrueba:hover{opacity:1}#tbPrueba b{font-weight:600}#tbPrueba button{border:0;border-radius:999px;padding:5px 10px;background:rgba(255,255,255,.92);color:#3c3a37;font:600 12px/1 system-ui,sans-serif;cursor:pointer}#tbPrueba button:disabled{opacity:.6}' +
        '@media print{#tbPrueba{display:none}}';
      document.head.appendChild(st);
      var d = document.createElement('div'); d.id = 'tbPrueba'; d.setAttribute('role', 'status');
      d.innerHTML = '<span>Prueba: <b></b></span><button type="button" title="Salir del modo prueba">Volver</button>';
      d.querySelector('b').textContent = (e.nombre ? e.nombre + ' (' + (ROLES[e.rol] || e.rol) + ')' : (ROLES[e.rol] || e.rol));
      d.querySelector('button').onclick = function () { var b = this; b.disabled = true;
        rpc('ver_como', { p_rol: null }).then(function () { try { sessionStorage.removeItem('tribu-mis-apps'); } catch (x) {} location.reload(); })
          .catch(function () { b.disabled = false; alert('No se pudo volver al rol de coordinador. Revise la conexión.'); }); };
      document.body.appendChild(d);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', revisar); else revisar();
})();

/* Sonidos de la campana (se generan en el navegador, sin archivos de audio).
   El coordinador elige el sonido por defecto para todos (app_config «sonidos_defecto»); cada persona puede cambiar el suyo en Usuarios → Mi cuenta.
   El sonido que aplica queda guardado en este navegador (tribu-sonidos-<usuario>) para que todas las pestañas lo usen sin consultar. */
(function () {
  'use strict';
  if (window.TribuSonido) return;
  var audio = null, ruido = null;
  // [id, nombre, grupo]
  var LISTA = [
    ['doble', 'Doble tono', 'Cortos'], ['pulsos', 'Pulsos rápidos', 'Cortos'], ['guau', 'Ladrido corto 🐶', 'Cortos'], ['miau', 'Maullido corto 🐱', 'Cortos'], ['pio', 'Pío de pajarito 🐦', 'Cortos'],
    ['timbre', 'Timbre (din-don)', 'Largos'], ['campana', 'Campana', 'Largos'], ['aullido', 'Aullido de perro 🐶', 'Largos'], ['miau_largo', 'Maullido largo 🐱', 'Largos'],
    ['triple', 'Triple aviso', 'Alarmantes'], ['sirena', 'Sirena', 'Alarmantes'], ['guau3', 'Ladridos de alerta 🐶', 'Alarmantes'], ['bufido', 'Gato bufando 🐱', 'Alarmantes'],
    ['suave', 'Suave', 'Tranquilos'], ['ronroneo', 'Ronroneo 🐱', 'Tranquilos'], ['miau_suave', 'Maullido suave 🐱', 'Tranquilos'], ['gotas', 'Gotas de agua', 'Tranquilos']];
  var GRUPOS = ['Cortos', 'Largos', 'Alarmantes', 'Tranquilos'];
  var DEF = { urg: 'triple', norm: 'doble', vol: 1 };
  function ctx() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) {} return audio; }
  document.addEventListener('pointerdown', function () { ctx(); }, { once: true });
  function buf(a) { if (ruido) return ruido; ruido = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); var d = ruido.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ruido; }
  function curva(p, pts, t0) { pts.forEach(function (x, i) { var t = t0 + x[0]; if (i === 0) p.setValueAtTime(x[1], t); else p.linearRampToValueAtTime(x[1], t); }); }
  /* Una voz: o = {tipo:'sawtooth'|'sine'|'triangle'|'square'|'ruido', f:[[t,Hz]], g:[[t,vol]], fil:{tipo, f:[[t,Hz]], q}, vib:[Hz, profundidad], am:[Hz, profundidad]} */
  function voz(a, t0, vol, o) {
    var g = a.createGain(), src, fin = o.g[o.g.length - 1][0];
    g.gain.setValueAtTime(0.0001, t0); o.g.forEach(function (x) { g.gain.linearRampToValueAtTime(Math.max(0.0001, x[1] * vol), t0 + x[0]); });
    if (o.tipo === 'ruido') { src = a.createBufferSource(); src.buffer = buf(a); src.loop = true; }
    else { src = a.createOscillator(); src.type = o.tipo; curva(src.frequency, o.f, t0);
      if (o.vib) { var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(src.frequency); l.start(t0); l.stop(t0 + fin + 0.05); } }
    var ult = src;
    if (o.fil) { var fl = a.createBiquadFilter(); fl.type = o.fil.tipo; fl.Q.value = o.fil.q || 1; curva(fl.frequency, o.fil.f, t0); ult.connect(fl); ult = fl; }
    if (o.am) { var m = a.createGain(), lo = a.createOscillator(), log = a.createGain(); m.gain.value = 1 - o.am[1]; lo.frequency.value = o.am[0]; log.gain.value = o.am[1]; lo.connect(log); log.connect(m.gain); lo.start(t0); lo.stop(t0 + fin + 0.05); ult.connect(m); ult = m; }
    ult.connect(g); g.connect(a.destination); src.start(t0); src.stop(t0 + fin + 0.05);
  }
  function tono(f, t, d, v, tipo) { return { tipo: tipo || 'sine', f: [[0, f]], g: [[0, 0.0001], [0.015, v || 0.25], [d, 0.0001]], t: t }; }
  var gato = function (t, largo, suave) { var k = largo || 1;
    return [{ tipo: suave ? 'triangle' : 'sawtooth', t: t, f: [[0, 470], [0.13 * k, 820], [0.45 * k, 700], [0.62 * k, 520]], g: [[0, 0.0001], [0.05, suave ? 0.55 : 0.62], [0.42 * k, suave ? 0.45 : 0.58], [0.64 * k, 0.0001]],
             fil: { tipo: 'bandpass', f: [[0, 1000], [0.15 * k, 1750], [0.5 * k, 1300]], q: suave ? 2 : 4 }, vib: [6, 10] },
            { tipo: 'sawtooth', t: t, f: [[0, 470], [0.13 * k, 820], [0.45 * k, 700], [0.62 * k, 520]], g: [[0, 0.0001], [0.05, suave ? 0.08 : 0.22], [0.42 * k, 0.15], [0.64 * k, 0.0001]], fil: { tipo: 'bandpass', f: [[0, 2600], [0.5 * k, 2900]], q: 6 } }]; };
  var perro = function (t) { return [{ tipo: 'sawtooth', t: t, f: [[0, 330], [0.05, 290], [0.16, 170]], g: [[0, 0.0001], [0.012, 0.55], [0.09, 0.3], [0.19, 0.0001]], fil: { tipo: 'bandpass', f: [[0, 800], [0.16, 550]], q: 1.4 } },
                                     { tipo: 'ruido', t: t, g: [[0, 0.0001], [0.01, 0.3], [0.09, 0.0001]], fil: { tipo: 'bandpass', f: [[0, 1300]], q: 1.2 } }]; };
  function patron(id) {
    var r = function (l, veces, cada) { var out = []; for (var i = 0; i < veces; i++) l.forEach(function (n) { var c = Object.assign({}, n); c.t = (n.t || 0) + i * cada; out.push(c); }); return out; };
    switch (id) {
      case 'triple': return r([tono(988, 0, 0.35), tono(1319, 0.18, 0.35), tono(988, 0.36, 0.35)], 1, 0);
      case 'doble': return [tono(880, 0, 0.35), tono(1320, 0.16, 0.35)];
      case 'timbre': return [tono(659, 0, 0.9, 0.3), tono(523, 0.45, 1.1, 0.3)];
      case 'campana': return r([tono(1047, 0, 1.4, 0.28), tono(2893, 0, 0.6, 0.06), tono(1568, 0, 1, 0.08)], 2, 0.8);
      case 'sirena': var l = []; for (var i = 0; i < 6; i++) l.push(tono(i % 2 ? 660 : 990, i * 0.25, 0.25, 0.24, 'square')); return l;
      case 'pulsos': var p = []; for (var j = 0; j < 4; j++) p.push(tono(1500, j * 0.14, 0.09, 0.22)); return p;
      case 'suave': return [tono(523, 0, 0.5, 0.2, 'triangle'), tono(659, 0.15, 0.5, 0.2, 'triangle'), tono(784, 0.3, 0.7, 0.2, 'triangle')];
      case 'miau': return gato(0, 1);
      case 'miau_largo': return gato(0, 1.9);
      case 'miau_suave': return gato(0, 1.3, true);
      case 'guau': return perro(0);
      case 'guau3': return perro(0).concat(perro(0.26), perro(0.52), perro(1.05), perro(1.31));
      case 'aullido': return [{ tipo: 'triangle', t: 0, f: [[0, 380], [0.6, 640], [1.6, 590], [2.2, 430]], g: [[0, 0.0001], [0.35, 0.32], [1.7, 0.28], [2.25, 0.0001]], fil: { tipo: 'lowpass', f: [[0, 1600]], q: 1 }, vib: [5, 9] },
                              { tipo: 'sawtooth', t: 0, f: [[0, 380], [0.6, 640], [1.6, 590], [2.2, 430]], g: [[0, 0.0001], [0.35, 0.05], [1.7, 0.04], [2.25, 0.0001]], fil: { tipo: 'bandpass', f: [[0, 1200]], q: 3 }, vib: [5, 9] }];
      case 'bufido': return [{ tipo: 'ruido', t: 0, g: [[0, 0.0001], [0.06, 0.22], [0.7, 0.17], [1, 0.0001]], fil: { tipo: 'highpass', f: [[0, 2200], [1, 3200]], q: 0.7 } },
                             { tipo: 'sawtooth', t: 0.05, f: [[0, 95], [0.9, 80]], g: [[0, 0.0001], [0.1, 0.18], [0.85, 0.12], [0.95, 0.0001]], fil: { tipo: 'lowpass', f: [[0, 500]], q: 1 }, am: [28, 0.6] }];
      case 'ronroneo': return [{ tipo: 'ruido', t: 0, g: [[0, 0.0001], [0.3, 0.5], [1.9, 0.45], [2.4, 0.0001]], fil: { tipo: 'lowpass', f: [[0, 320]], q: 0.8 }, am: [24, 0.85] },
                               { tipo: 'sawtooth', t: 0, f: [[0, 48]], g: [[0, 0.0001], [0.3, 0.12], [1.9, 0.1], [2.4, 0.0001]], fil: { tipo: 'lowpass', f: [[0, 260]], q: 1 }, am: [24, 0.9] }];
      case 'pio': return [{ tipo: 'sine', t: 0, f: [[0, 2600], [0.07, 4200]], g: [[0, 0.0001], [0.01, 0.2], [0.08, 0.0001]] }, { tipo: 'sine', t: 0.13, f: [[0, 2800], [0.07, 4400]], g: [[0, 0.0001], [0.01, 0.2], [0.09, 0.0001]] }];
      case 'gotas': return [0, 0.28, 0.65].map(function (t, i) { return { tipo: 'sine', t: t, f: [[0, 1300 - i * 150], [0.09, 520 - i * 60]], g: [[0, 0.0001], [0.008, 0.28], [0.18, 0.0001]] }; });
      default: return [];
    }
  }
  function duracion(l) { return l.reduce(function (m, o) { return Math.max(m, (o.t || 0) + o.g[o.g.length - 1][0]); }, 0); }
  function tocar(id, urg, vol) {
    if (!id || id === 'mudo') return; var a = ctx(); if (!a) return;
    var l = patron(id); if (!l.length) return; var v = vol == null ? prefs().vol : vol, d = duracion(l), veces = urg && d < 1.6 ? 2 : 1;   // urgente: se repite si es corto
    for (var k = 0; k < veces; k++) l.forEach(function (o) { try { voz(a, a.currentTime + 0.02 + (o.t || 0) + k * (d + 0.35), v, o); } catch (e) {} });
  }
  function clave() { try { var s = JSON.parse(localStorage.getItem('sb-qmtbjeexervjkmjflfnl-auth-token') || 'null'); return 'tribu-sonidos-' + (s && s.user ? s.user.id : ''); } catch (e) { return 'tribu-sonidos-'; } }
  function prefs() { var p = null; try { p = JSON.parse(localStorage.getItem(clave()) || 'null'); } catch (e) {} p = p || {};
    return { urg: p.urg || DEF.urg, norm: p.norm || DEF.norm, vol: p.vol == null ? DEF.vol : Number(p.vol) }; }
  function guardarLocal(p) { try { localStorage.setItem(clave(), JSON.stringify(p || {})); localStorage.setItem(clave() + '-t', String(Date.now())); } catch (e) {} }
  window.TribuSonido = {
    LISTA: LISTA, GRUPOS: GRUPOS, DEF: DEF, prefs: prefs, guardarLocal: guardarLocal, tocar: tocar,
    nombre: function (id) { var x = LISTA.filter(function (y) { return y[0] === id; })[0]; return id === 'mudo' ? 'Sin sonido' : x ? x[1] : id; },
    aviso: function (urg) { var p = prefs(); tocar(urg ? p.urg : p.norm, urg, p.vol); }
  };
  // traer el sonido que aplica (el propio o el de la empresa), una vez por carga, solo en la ventana de más arriba de la app
  try { var w = window; while (w !== w.parent) { w = w.parent; if (w.TribuSonido) return; } } catch (e) {}
  setTimeout(function () { try { var s = JSON.parse(localStorage.getItem('sb-qmtbjeexervjkmjflfnl-auth-token') || 'null'); if (!s || !s.access_token) return;
    var t0 = Date.now();
    fetch('https://qmtbjeexervjkmjflfnl.supabase.co/rest/v1/rpc/mis_sonidos', { method: 'POST', headers: { apikey: 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (p) { var t = 0; try { t = Number(localStorage.getItem(clave() + '-t')) || 0; } catch (e) {}
        if (p && typeof p === 'object' && t < t0) guardarLocal({ urg: p.urg, norm: p.norm, vol: p.vol }); }).catch(function () {}); } catch (e) {} }, 4000);
})();

/* Panel de solicitudes: tareas que el usuario debe atender (p. ej. revisar un ticket cerrado donde quedó como responsable).
   Botón con campana en todas las apps; al llegar una nueva: aviso en pantalla, sonido, número en el ícono de la pestaña y en el título,
   y aviso del navegador si el usuario lo activó. Se consulta cada 30 s (cada 2 min con la pestaña oculta). */
(function () {
  'use strict';
  /* Una sola campana: si esta página está dentro de otra página de la app que ya tiene la suya (p. ej. el cotizador dentro del contenedor de Ventas,
     que a su vez está en la ventana de pestañas), aquí no se muestra ni se consulta. La página directamente dentro de las pestañas sí consulta y avisa a la ventana. */
  try { if (window.parent !== window && (window.parent.__tribuSol || window.parent.__ventasShell)) return; } catch (e) {}
  window.__tribuSol = true;
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co', KEY_SB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v';
  var RAIZ = ((document.currentScript && document.currentScript.src) || '').replace(/comun\/apps\.js.*$/, '');
  var LISTA = [], ABIERTO = false, VISTA = 'pend', SEC = null, T0 = null, iconos = null, tituloBase = null, audio = null;
  function sesion() { try { var s = JSON.parse(localStorage.getItem('sb-qmtbjeexervjkmjflfnl-auth-token') || 'null'); return s && s.access_token ? s : null; } catch (e) { return null; } }
  function rpc(n, body) { var s = sesion(); if (!s) return Promise.reject(new Error('sin sesión'));
    return fetch(URL_SB + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: KEY_SB, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) throw new Error((j && j.message) || String(r.status)); return j; }); }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cuando(ts, soloFecha) { try { return new Intl.DateTimeFormat('es-CO', soloFecha ? { timeZone: 'America/Bogota', day: 'numeric', month: 'short', year: 'numeric' } : { timeZone: 'America/Bogota', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(ts)); } catch (e) { return ''; } }
  function claveVistas() { var s = sesion(); return 'tribu-sol-vistas-' + (s && s.user ? s.user.id : ''); }
  function vistas() { try { return JSON.parse(localStorage.getItem(claveVistas()) || '[]'); } catch (e) { return []; } }
  function guardarVistas(ids) { try { localStorage.setItem(claveVistas(), JSON.stringify(ids.slice(-300))); } catch (e) {} }
  var pend = function () { return LISTA.filter(function (x) { return x.estado === 'pendiente'; }); };
  // Notificaciones: avisos informativos (su primera respuesta es «Entendido»). Solicitudes: piden hacer algo.
  var esAviso = function (x) { return x.es_aviso != null ? !!x.es_aviso : !!(Array.isArray(x.acciones) && x.acciones[0] && x.acciones[0].id === 'entendido'); };
  var deSec = function (sec) { return LISTA.filter(function (x) { return esAviso(x) === (sec === 'not'); }); };
  var pendDe = function (sec) { return deSec(sec).filter(function (x) { return x.estado === 'pendiente'; }); };
  // Urgentes: piden atención inmediata (p. ej. un domicilio no entregado). Campana roja, aviso que no se cierra solo y recordatorio cada 10 min.
  var urgPend = function () { return pend().filter(function (x) { return x.urgente; }); }, ULT_URG = 0;

  var css = '.solb{position:fixed;left:16px;bottom:16px;z-index:9998;width:52px;height:52px;border-radius:50%;border:0;background:#2F3A1F;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.solb svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.solb:focus-visible{outline:3px solid #9BC53D;outline-offset:2px}'
    + '.solb b{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#D92D20;color:#fff;font:700 12px/22px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}'
    + '.solb.nueva{animation:solpulso 1s ease-in-out 4}@keyframes solpulso{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}'
    + '.solp{position:fixed;top:0;right:0;bottom:0;z-index:9999;width:min(440px,100vw);background:#fff;box-shadow:-8px 0 30px rgba(0,0,0,.2);display:flex;flex-direction:column;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a16}'
    + '.solp header{display:flex;align-items:center;gap:8px;padding:16px 18px;border-bottom:1px solid #E6E9DF}.solp header h2{margin:0;font-size:18px;flex:1}.solp header button{border:0;background:none;font-size:22px;cursor:pointer;color:#555;padding:4px 8px}'
    + '.solt{display:flex;gap:4px;padding:10px 18px 0}.solt button{border:0;background:#F1F3EC;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit;color:#4A4848}.solt button[aria-pressed="true"]{background:#2F3A1F;color:#fff}'
    + '.soll{flex:1;overflow:auto;padding:12px 18px 18px;display:flex;flex-direction:column;gap:10px}.solv{color:#666;text-align:center;padding:30px 10px}'
    + '.soli{border:1px solid #E6E9DF;border-radius:12px;padding:12px 14px}.soli.pend{border-color:#E8A317;background:#FFFBF0}.soli h3{margin:0 0 2px;font-size:15px}.soli small{color:#666;display:block}'
    + '.soli pre{white-space:pre-wrap;font:12.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;background:#F7F8F4;border-radius:8px;padding:8px 10px;margin:8px 0;max-height:230px;overflow:auto}'
    + '.solacc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.solacc button,.solacc a{border:1px solid #CFD6C4;background:#fff;border-radius:8px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;color:#2F3A1F;text-decoration:none}'
    + '.solacc button.pri{background:#2F3A1F;color:#fff;border-color:#2F3A1F}.solacc button:disabled{opacity:.5;cursor:default}.solcom{width:100%;min-height:64px;margin-top:8px;border:1px solid #CFD6C4;border-radius:8px;padding:8px;font:inherit;box-sizing:border-box}'
    + '.soltb{margin-top:4px;color:#8A5A00!important;font-weight:600}.solres{margin-top:6px;font-size:13px;font-weight:600}.solres.mal{color:#B42318}.solres.ok{color:#1B7F3B}.solnot{margin:0 18px 10px;font-size:12.5px;color:#555}.solnot button{border:0;background:none;color:#2F6F3E;font-weight:700;cursor:pointer;padding:0;text-decoration:underline}'
    + '.solav{position:fixed;left:80px;bottom:18px;z-index:9998;max-width:min(380px,calc(100vw - 100px));background:#2F3A1F;color:#fff;border-radius:12px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:14px/1.4 system-ui,sans-serif;cursor:pointer}'
    + '.solsec{display:grid;grid-template-columns:1fr 1fr;margin:0 18px;border-bottom:1px solid #E6E9DF}.solsec button{border:0;background:none;padding:12px 6px 10px;font:600 14.5px system-ui,sans-serif;color:#676565;cursor:pointer;border-bottom:3px solid transparent;display:flex;align-items:center;justify-content:center;gap:7px}'
    + '.solsec button[aria-pressed="true"]{color:#2F3A1F;border-bottom-color:#2F3A1F}.solsec i{font-style:normal;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#D92D20;color:#fff;font:700 11.5px/20px system-ui,sans-serif}'
    + '.solbar{display:flex;justify-content:flex-end;padding:0 18px}.solbar button{border:0;background:none;color:#2F6F3E;font:600 12.5px system-ui,sans-serif;cursor:pointer;text-decoration:underline;padding:8px 0 0}'
    + '.soli.arch{opacity:.8}.solacc button.arc{margin-left:auto;color:#555;border-color:#E0E3DA;font-weight:500}'
    + '.soli.urg{border:2px solid #D92D20;background:#FEF3F2}.soli.urg h3{color:#B42318}.solurg{display:inline-block;width:max-content;margin:0 0 4px;padding:2px 8px;border-radius:999px;background:#D92D20;color:#fff;font:700 11px/1.5 system-ui,sans-serif;letter-spacing:.04em}'
    + '.solb.urg{background:#D92D20;animation:solurg 1.6s ease-in-out infinite}@keyframes solurg{0%,100%{box-shadow:0 6px 18px rgba(0,0,0,.25),0 0 0 0 rgba(217,45,32,.55)}50%{box-shadow:0 6px 18px rgba(0,0,0,.25),0 0 0 12px rgba(217,45,32,0)}}'
    + '.solav.urg{background:#B42318;border:2px solid #fff}.solsec i.u{background:#B42318;box-shadow:0 0 0 2px #FECDCA}'
    + '.solav b{display:block;margin-bottom:2px}@media print{.solb,.solp,.solav{display:none!important}}';

  function sonar(urg) { try { window.TribuSonido.aviso(urg); } catch (e) {} }   // el sonido que la persona eligió en Mi cuenta
  function alarma5s() {   // alarma de 5 segundos (sirena de dos tonos), p. ej. un pago sin validar después de 1 hora
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
      var t0 = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = 'square';
      for (var i = 0; i < 20; i++) o.frequency.setValueAtTime(i % 2 ? 660 : 990, t0 + i * 0.25);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.05); g.gain.setValueAtTime(0.18, t0 + 4.9); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 5);
      o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + 5.05);
    } catch (e) {}
  }
  document.addEventListener('pointerdown', function () { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) {} }, { once: true });

  function iconoConNumero(n) {   // número rojo sobre el ícono de la pestaña
    if (!iconos) iconos = [].slice.call(document.querySelectorAll('link[rel~="icon"]')).map(function (l) { return { l: l, href: l.href }; });
    if (tituloBase == null) tituloBase = document.title.replace(/^\(\d+\)\s*/, '');
    document.title = (n ? '(' + n + ') ' : '') + tituloBase;
    if (!n) { iconos.forEach(function (i) { i.l.href = i.href; }); return; }
    var img = new Image(); img.onload = function () {
      try { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.drawImage(img, 0, 0, 64, 64);
        x.beginPath(); x.arc(46, 18, 18, 0, 2 * Math.PI); x.fillStyle = '#D92D20'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
        x.fillStyle = '#fff'; x.font = 'bold ' + (n > 9 ? 20 : 24) + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n > 9 ? '9+' : String(n), 46, 19);
        var u = c.toDataURL('image/png'); iconos.forEach(function (i) { i.l.href = u; }); } catch (e) {}
    };
    img.src = RAIZ + 'comun/icon-192.png';
  }

  var btn = null, panel = null, aviso = null;
  function boton() {
    if (btn) return btn;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'solb'; btn.setAttribute('aria-label', 'Solicitudes y notificaciones');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 003.4 0"/></svg><b hidden></b>';
    btn.onclick = function () { ABIERTO ? cerrar() : abrir(); };
    document.body.appendChild(btn); return btn;
  }
  function pintarBoton() { var ns = pendDe('sol').length, nn = pendDe('not').length, n = ns + nn, nu = urgPend().length, b = boton().querySelector('b'); b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n);
    btn.classList.toggle('urg', !!nu);
    var partes = []; if (nu) partes.push(nu === 1 ? '1 urgente' : nu + ' urgentes'); if (ns) partes.push(ns === 1 ? '1 solicitud pendiente' : ns + ' solicitudes pendientes'); if (nn) partes.push(nn === 1 ? '1 notificación sin leer' : nn + ' notificaciones sin leer');
    btn.title = n ? partes.join(' y ') : 'Solicitudes y notificaciones: no tienes pendientes'; btn.setAttribute('aria-label', btn.title); iconoConNumero(n);
    try { if (window.parent !== window && window.parent.__tribuPestanas) window.parent.postMessage({ tribu: 'sol', n: n, u: nu, t: btn.title }, location.origin); } catch (e) {} }   // la campana del menú lateral
  function avisar(nuevas, recordar) {
    if (!nuevas.length) return;
    var urg = nuevas.filter(function (x) { return x.urgente; }); if (urg.length) { nuevas = urg; ULT_URG = Date.now(); }
    if (nuevas.some(function (x) { return x.tipo === 'pag_alarma'; }) && !recordar) alarma5s(); else sonar(!!urg.length); boton().classList.remove('nueva'); void btn.offsetWidth; btn.classList.add('nueva');
    if (ABIERTO) return;   // con el panel abierto basta el sonido: la solicitud ya se ve en la lista
    if (aviso) aviso.remove(); aviso = document.createElement('div'); aviso.className = 'solav' + (urg.length ? ' urg' : ''); aviso.setAttribute('role', 'alert');
    var nA = nuevas.filter(esAviso).length, nS = nuevas.length - nA;
    var qn = nA && nS ? nS + (nS === 1 ? ' solicitud' : ' solicitudes') + ' y ' + nA + (nA === 1 ? ' notificación nueva' : ' notificaciones nuevas')
      : nA ? (nA === 1 ? 'Nueva notificación' : nA + ' notificaciones nuevas') : (nS === 1 ? 'Nueva solicitud' : nS + ' solicitudes nuevas');
    if (urg.length) qn = (recordar ? 'Sigue pendiente · ' : '') + (urg.length === 1 ? 'Solicitud URGENTE' : urg.length + ' solicitudes URGENTES');
    aviso.innerHTML = '<b>' + qn + '</b>' + esc(nuevas[0].titulo) + '<br><u>Toca para atender</u>';
    aviso.onclick = function () { aviso.remove(); aviso = null; abrir(); }; document.body.appendChild(aviso);
    if (!urg.length) { var este = aviso; setTimeout(function () { if (aviso === este) { aviso.remove(); aviso = null; } }, 12000); }   // la urgente queda hasta que la toquen
    try { if (window.Notification && Notification.permission === 'granted' && document.hidden) {
      var nt = new Notification('Tribu · ' + qn, { body: nuevas[0].titulo, icon: RAIZ + 'comun/icon-192.png', tag: urg.length ? 'tribu-urg' : 'tribu-sol', requireInteraction: !!urg.length, renotify: !!urg.length });
      nt.onclick = function () { window.focus(); abrir(); nt.close(); }; } } catch (e) {}
  }
  /* Primero una consulta liviana (sol_firma, ~60 bytes); la lista completa (sol_mias) solo se pide si algo cambió. */
  var FIRMA = null;
  function recordarUrg() { if (urgPend().length && Date.now() - ULT_URG > 10 * 60 * 1000) { if (ULT_URG) avisar(urgPend(), true); else ULT_URG = Date.now(); } }
  function cargar(forzar) {
    if (!sesion()) return;
    if (forzar !== true && FIRMA) {
      rpc('sol_firma').then(function (f) { if (f && f.f === FIRMA) { recordarUrg(); return; } FIRMA = null; cargar(true); }).catch(function () {});
      return;
    }
    rpc('sol_firma').then(function (f) { FIRMA = f && f.f; }).catch(function () {});
    rpc('sol_mias').then(function (l) {
      LISTA = Array.isArray(l) ? l : []; pintarBoton();
      var vs = vistas(), nuevas = pend().filter(function (x) { return vs.indexOf(x.id) < 0; });
      if (nuevas.length) { guardarVistas(vs.concat(nuevas.map(function (x) { return x.id; }))); avisar(nuevas); }
      else recordarUrg();   // recordatorio de las urgentes sin atender
      if (ABIERTO) pintarPanel();
    }).catch(function () {});
  }
  function abrir() { ABIERTO = true; if (aviso) { aviso.remove(); aviso = null; } if (!panel) { panel = document.createElement('aside'); panel.className = 'solp'; panel.setAttribute('aria-label', 'Solicitudes y notificaciones'); document.body.appendChild(panel); }
    panel.hidden = false; if (!SEC) SEC = pendDe('sol').length || !pendDe('not').length ? 'sol' : 'not'; VISTA = 'pend'; pintarPanel(); var c = panel.querySelector('header button'); if (c) c.focus(); }
  function cerrar() { ABIERTO = false; if (panel) panel.hidden = true; if (btn) btn.focus(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ABIERTO) cerrar(); });
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.tribu === 'sol-abrir') { if (sesion()) { if (!LISTA.length) cargar(true); ABIERTO ? cerrar() : abrir(); } } });
  function pintarPanel() {
    if (!SEC) SEC = 'sol';
    var todas = deSec(SEC), aviso = SEC === 'not', p = todas.filter(function (x) { return x.estado === 'pendiente'; });
    var at = todas.filter(function (x) { return x.estado !== 'pendiente' && !x.archivada_en; }), ar = todas.filter(function (x) { return x.estado !== 'pendiente' && x.archivada_en; });
    var ver = VISTA === 'pend' ? p : VISTA === 'at' ? at : ar;
    var ns = pendDe('sol').length, nn = pendDe('not').length, permiso = window.Notification ? Notification.permission : 'denied';
    var NOMB = aviso ? { pend: 'Sin leer', at: 'Leídas', arch: 'Archivadas' } : { pend: 'Pendientes', at: 'Atendidas', arch: 'Archivadas' };
    var VACIO = aviso ? { pend: 'No tienes notificaciones sin leer.', at: 'No hay notificaciones leídas sin archivar.', arch: 'No hay notificaciones archivadas en los últimos 30 días.' }
      : { pend: 'No tienes solicitudes pendientes.', at: 'No hay solicitudes atendidas sin archivar.', arch: 'No hay solicitudes archivadas en los últimos 30 días.' };
    panel.innerHTML = '<header><h2>' + (aviso ? 'Notificaciones' : 'Solicitudes') + '</h2><button type="button" aria-label="Cerrar">×</button></header>'
      + '<div class="solsec" role="group" aria-label="Tipo"><button type="button" data-s="sol" aria-pressed="' + (SEC === 'sol') + '">Solicitudes' + (ns ? '<i' + (urgPend().length ? ' class="u" title="Hay urgentes"' : '') + '>' + ns + '</i>' : '') + '</button>'
      + '<button type="button" data-s="not" aria-pressed="' + (SEC === 'not') + '">Notificaciones' + (nn ? '<i>' + nn + '</i>' : '') + '</button></div>'
      + '<div class="solt" role="group">' + ['pend', 'at', 'arch'].map(function (v) { var c = v === 'pend' ? p.length : v === 'at' ? at.length : ar.length;
          return '<button type="button" data-v="' + v + '" aria-pressed="' + (VISTA === v) + '">' + NOMB[v] + ' (' + c + ')</button>'; }).join('') + '</div>'
      + ((VISTA === 'at' ? at : VISTA === 'pend' && aviso ? p : []).length > 1 ? '<div class="solbar"><button type="button" data-a="archtodas">Archivar todas (' + (VISTA === 'at' ? at : p).length + ')</button></div>' : '')
      + (permiso === 'default' ? '<p class="solnot">¿Quieres que el navegador te avise aunque estés en otra pestaña? <button type="button" data-a="notif">Activar avisos</button></p>' : '')
      + '<div class="soll">' + (ver.length ? ver.map(function (s) {
        var acc = Array.isArray(s.acciones) ? s.acciones : [], abrirE = s.enlace ? '<a href="' + esc(RAIZ + s.enlace) + '">Abrir</a>' : s.ref_tabla === 'app_mejoras' && s.ref_id ? '<button type="button" data-mej="' + s.ref_id + '">Abrir</button>' : '';
        var res = s.estado === 'anulada' ? '<div class="solres">' + (s.respuesta === 'otro' ? esc(s.comentario || 'La atendió otra persona') : s.respuesta === 'no_aplica' ? 'Ya no aplica: ' + esc(s.comentario || '') : 'Ya no aplica (' + esc(s.respuesta === 'reabierto' ? 'el ticket se reabrió' : 'anulada') + ')') + '</div>'
          : s.estado === 'atendida' ? (function () { var a = acc.filter(function (x) { return x.id === s.respuesta; })[0]; return '<div class="solres ' + (s.respuesta === 'desacuerdo' ? 'mal' : 'ok') + '">' + esc(a ? a.t : s.respuesta) + ' · ' + esc(cuando(s.atendida_en, esAviso(s))) + '</div>' + (s.comentario ? '<small>' + esc(s.comentario) + '</small>' : ''); })() : '';
        var arcB = s.estado === 'pendiente' && !esAviso(s) ? '' : '<button type="button" class="arc" data-arc="' + (s.archivada_en ? 0 : 1) + '"' + (s.estado === 'pendiente' ? ' title="Queda como leída y se archiva"' : '') + '>' + (s.archivada_en ? 'Sacar del archivo' : 'Archivar') + '</button>';
        return '<article class="soli ' + (s.estado === 'pendiente' ? 'pend' + (s.urgente ? ' urg' : '') : s.archivada_en ? 'arch' : '') + '" data-id="' + s.id + '">' + (s.urgente && s.estado === 'pendiente' ? '<span class="solurg">URGENTE</span>' : '') + '<h3>' + esc(s.titulo) + '</h3><small>' + esc(cuando(s.creado_en, esAviso(s))) + (s.creado_por ? ' · enviada por ' + esc(s.creado_por) : '') + '</small>'
          + (s.detalle ? '<pre>' + esc(s.detalle) + '</pre>' : '') + (s.tambien && s.estado === 'pendiente' ? '<small class="soltb">También le llegó a ' + esc(s.tambien) + '. La primera respuesta cierra la solicitud para los demás.</small>' : '') + res
          + (s.estado === 'pendiente' ? '<div class="solacc">' + acc.map(function (a, i) { return '<button type="button" class="' + (i === 0 ? 'pri' : '') + '" data-r="' + esc(a.id) + '" data-c="' + (a.comentario ? 1 : 0) + '">' + esc(a.t) + '</button>'; }).join('') + abrirE + arcB + '</div>'
            : '<div class="solacc">' + abrirE + arcB + '</div>')
          + '</article>'; }).join('') : '<div class="solv">' + VACIO[VISTA] + '</div>') + '</div>';
    panel.querySelector('header button').onclick = cerrar;
    [].forEach.call(panel.querySelectorAll('.solsec button'), function (b) { b.onclick = function () { SEC = b.dataset.s; VISTA = 'pend'; pintarPanel(); }; });
    [].forEach.call(panel.querySelectorAll('.solt button'), function (b) { b.onclick = function () { VISTA = b.dataset.v; pintarPanel(); }; });
    var nb = panel.querySelector('[data-a="notif"]'); if (nb) nb.onclick = function () { try { Notification.requestPermission().then(function () { pintarPanel(); }); } catch (e) {} };
    var tb = panel.querySelector('[data-a="archtodas"]'); if (tb) tb.onclick = function () { archivar((VISTA === 'at' ? at : p).map(function (x) { return x.id; }), true, tb); };
    [].forEach.call(panel.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { responder(b); }; });
    [].forEach.call(panel.querySelectorAll('[data-mej]'), function (b) { b.onclick = function () { var id = Number(b.dataset.mej); cerrar();
      if (window.TribuMejora) window.TribuMejora.abrir('mias', id); else { try { window.top.postMessage({ tribu: 'mejora-abrir', id: id }, location.origin); } catch (e) {} } }; });
    [].forEach.call(panel.querySelectorAll('[data-arc]'), function (b) { b.onclick = function () { archivar([Number(b.closest('.soli').dataset.id)], b.dataset.arc === '1', b); }; });
  }
  function archivar(ids, si, b) {
    if (b) b.disabled = true;
    rpc('sol_archivar', { p_ids: ids, p_archivar: si }).then(function () {
      var ahora = new Date().toISOString(); LISTA.forEach(function (x) { if (ids.indexOf(x.id) >= 0) { x.archivada_en = si ? ahora : null;
        if (si && x.estado === 'pendiente' && esAviso(x)) { x.estado = 'atendida'; x.respuesta = 'entendido'; x.atendida_en = ahora; } } }); pintarBoton();
      pintarPanel(); cargar(true);
    }).catch(function (e) { if (b) b.disabled = false; alert('No se pudo ' + (si ? 'archivar' : 'sacar del archivo') + ': ' + e.message); });
  }
  function responder(b) {
    var art = b.closest('.soli'), id = Number(art.dataset.id), com = art.querySelector('.solcom');
    if (b.dataset.c === '1' && !com) { com = document.createElement('textarea'); com.className = 'solcom'; com.placeholder = '¿Por qué? (obligatorio)'; art.querySelector('.solacc').before(com); com.focus(); b.textContent = 'Enviar: ' + b.textContent; return; }
    if (b.dataset.c === '1' && !com.value.trim()) { com.focus(); return; }
    [].forEach.call(art.querySelectorAll('button'), function (x) { x.disabled = true; });
    rpc('sol_atender', { p_id: id, p_respuesta: b.dataset.r, p_comentario: com ? com.value.trim() : null })
      .then(function () { cargar(true); })
      .catch(function (e) { [].forEach.call(art.querySelectorAll('button'), function (x) { x.disabled = false; }); alert(/atendi|no aplica|no está pendiente/i.test(e.message) ? e.message : 'No se pudo guardar la respuesta: ' + e.message); cargar(true); });
  }
  function ciclo() { clearTimeout(T0); cargar(); T0 = setTimeout(ciclo, document.hidden ? 180000 : 60000); }
  function iniciar() { if (!sesion()) { setTimeout(iniciar, 5000); return; } ciclo(); }   // la campana aparece cuando la consulta responde
  document.addEventListener('visibilitychange', function () { if (!document.hidden && sesion()) ciclo(); });
  window.TribuSolicitudes = { recargar: function () { cargar(true); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

/* Alertas inmediatas (comun/alertas.js): se cargan en todas las páginas que usan este archivo */
(function () {
  if (window.__tribuAlertas || document.querySelector('script[src*="comun/alertas.js"]')) return;
  var s = document.querySelector('script[src*="comun/apps.js"]'); if (!s) return;
  var sc = document.createElement('script'); sc.src = new URL('alertas.js', s.src).href; document.head.appendChild(sc);
})();

/* Acceso por horario (asesores comerciales): fuera de su turno, con 1 hora de tolerancia antes y después, la app se bloquea.
   La base de datos ya no le entrega datos fuera del horario (regla zz_acceso_horario); aquí solo se muestra el aviso.
   El coordinador puede habilitar el acceso por unas horas en Talento humano → Horarios → Acceso a la app. */
(function () {
  'use strict';
  try { var w = window; while (w !== w.parent) { w = w.parent; if (w.__tribuAcceso) return; } } catch (e) {}
  window.__tribuAcceso = true;
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co', KEY_SB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', CLAVE = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  function sesion() { try { var s = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return s && s.access_token ? s : null; } catch (e) { return null; } }
  var hora = function (t) { return new Date(t).toLocaleTimeString('es-CO', { timeZone: 'America/Bogota', hour: 'numeric', minute: '2-digit' }); };
  var horaT = function (t) { if (!t) return ''; var p = String(t).split(':'), h = +p[0], m = p[1]; return (h % 12 || 12) + ':' + m + (h < 12 ? ' a. m.' : ' p. m.'); };
  var dia = function (f) { return new Date(f + 'T12:00:00Z').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var caja = null, chip = null, timer = null;
  function quitar() { if (caja) { caja.remove(); caja = null; document.documentElement.style.overflow = ''; } }
  function chipHab(d) {
    if (d && d.ok && d.restringido && d.habilitado_hasta && !(d.hoy && Date.now() >= Date.parse(d.hoy.desde) && Date.now() <= Date.parse(d.hoy.hasta))) {
      if (!chip) { chip = document.createElement('div'); chip.setAttribute('role', 'status'); chip.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#FFF6E0;color:#7A5410;border:1px solid #F0D9A8;border-radius:99px;padding:6px 12px;font:600 12.5px system-ui,sans-serif'; document.body.appendChild(chip); }
      chip.textContent = 'Acceso habilitado fuera de tu horario hasta las ' + hora(d.habilitado_hasta);
    } else if (chip) { chip.remove(); chip = null; }
  }
  function bloquear(d) {
    var ahora = Date.now(), h = d.hoy, px = d.proximo, lin = [];
    if (!h) lin.push('Hoy no tienes turno programado.');
    else if (ahora < Date.parse(h.desde)) lin.push('Tu turno de hoy es de ' + horaT(h.entrada) + ' a ' + horaT(h.salida) + '. Puedes entrar desde las ' + hora(h.desde) + '.');
    else lin.push('Tu turno de hoy fue de ' + horaT(h.entrada) + ' a ' + horaT(h.salida) + '. El acceso se cerró a las ' + hora(h.hasta) + '.');
    if (px && (!h || ahora > Date.parse(h.hasta))) lin.push('Próximo turno: ' + dia(px.fecha) + ', de ' + horaT(px.entrada) + ' a ' + horaT(px.salida) + '.');
    if (!caja) {
      caja = document.createElement('div'); caja.setAttribute('role', 'alertdialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-labelledby', 'accT');
      caja.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#F3F5EF;display:grid;place-items:center;padding:20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
      document.body.appendChild(caja); document.documentElement.style.overflow = 'hidden';
    }
    caja.innerHTML = '<div style="max-width:440px;width:100%;background:#fff;border-radius:18px;padding:28px 24px;box-shadow:0 10px 30px rgba(0,0,0,.08);text-align:center;color:#1E2A22">' +
      '<div style="width:56px;height:56px;margin:0 auto 12px;border-radius:50%;background:#E8F0FB;color:#1F4E8C;display:grid;place-items:center"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>' +
      '<h2 id="accT" style="margin:0 0 8px;font-size:20px;color:#1F4E8C">Estás fuera de tu horario</h2>' +
      lin.map(function (l) { l = l.replace(/\.\./g, '.'); return '<p style="margin:0 0 8px;font-size:15px;line-height:1.45">' + esc(l) + '</p>'; }).join('') +
      '<p style="margin:12px 0 18px;font-size:13.5px;color:#5E6B62">La app se puede usar desde ' + (d.tolerancia_min || 60) + ' minutos antes de tu entrada hasta ' + (d.tolerancia_min || 60) + ' minutos después de tu salida. Si necesitas entrar fuera de ese horario, pídele a tu coordinador que te habilite el acceso.</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" data-acc="rev" style="height:40px;padding:0 16px;border-radius:10px;border:1px solid #C9D1C4;background:#fff;font-weight:600;cursor:pointer">Volver a revisar</button>' +
      '<button type="button" data-acc="salir" style="height:40px;padding:0 16px;border-radius:10px;border:0;background:#25332A;color:#fff;font-weight:600;cursor:pointer">Cerrar sesión</button></div></div>';
    caja.querySelector('[data-acc=rev]').onclick = function () { revisar(true); };
    caja.querySelector('[data-acc=salir]').onclick = function () { try { localStorage.removeItem(CLAVE); sessionStorage.clear(); } catch (e) {} location.reload(); };
    caja.querySelector('[data-acc=rev]').focus();
  }
  function luego(ms) { clearTimeout(timer); timer = setTimeout(revisar, ms); }
  /* Una sola consulta compartida entre pestañas y marcos: el resultado se guarda en localStorage y los demás lo reutilizan. */
  var LK = 'tribu-acceso-cache';
  function aplicar(d) {
    if (!d || d.ok !== false) { quitar(); chipHab(d); luego(d && d.restringido ? 60000 : 600000); return; }
    chipHab(null); bloquear(d); luego(60000);
  }
  function revisar(forzar) {
    var s = sesion();
    if (!s) { quitar(); luego(5000); return; }
    var uid = (s.user && s.user.id) || '';
    if (forzar !== true) {
      try { var c = JSON.parse(localStorage.getItem(LK) || 'null');
        if (c && c.uid === uid && Date.now() - c.ts < (c.d && (c.d.restringido || c.d.ok === false) ? 55000 : 590000)) { aplicar(c.d); return; } } catch (e) {}
    }
    fetch(URL_SB + '/rest/v1/rpc/acceso_horario', { method: 'POST', headers: { apikey: KEY_SB, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (d) { try { localStorage.setItem(LK, JSON.stringify({ uid: uid, ts: Date.now(), d: d })); } catch (e) {} aplicar(d); })
      .catch(function () { luego(60000); });   // sin conexión o sesión renovándose: no se bloquea; se reintenta en 1 min (o al renovarse la sesión)
  }
  function iniciar() { revisar(); document.addEventListener('visibilitychange', function () { if (!document.hidden) revisar(); });
    window.addEventListener('storage', function (e) { if (e.key === CLAVE) revisar(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

/* Sugerir una mejora de la app: botón siempre a la vista (junto a la campana; en la ventana de pestañas, en el menú lateral).
   Cada persona ve solo sus solicitudes; las gestiona la Coordinación de procesos (Usuarios → Mejoras de la app). */
(function () {
  'use strict';
  try { var w = window; while (w !== w.parent) { w = w.parent; if (w.__tribuMejora) return; } } catch (e) {}
  window.__tribuMejora = true;
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co', KEY_SB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', CLAVE = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  var enPestanas = false; try { enPestanas = window.parent !== window && window.parent.__tribuPestanas === true; } catch (e) {}
  function sesion() { try { var s = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return s && s.access_token ? s : null; } catch (e) { return null; } }
  function rpc(fn, args) { var s = sesion(); if (!s) return Promise.reject(new Error('Inicia sesión.'));
    return fetch(URL_SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY_SB, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { var j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && j.message) || 'No se pudo conectar.'); return j; }); }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MODS = { logistica: 'Logística', ventas: 'Ventas', b2b: 'B2B', produccion: 'Producción', servicio: 'Servicio al cliente', talento: 'Talento humano', usuarios: 'Usuarios',
    politicas: 'Políticas', compras: 'Compras', calidad: 'Calidad', mercadeo: 'Mercadeo', gestion: 'Gestión Humana' };
  function dondeEstoy() {   // la página que la persona tiene abierta (si es la ventana de pestañas o un contenedor, la de adentro)
    var l = location, t = document.title;
    try { var f = document.querySelector('iframe:not([hidden])'); if (f && f.contentWindow && f.contentWindow.location.pathname) { l = f.contentWindow.location; t = f.contentWindow.document.title || t; } } catch (e) {}
    var seg = (l.pathname.split('/').filter(Boolean)[0] || '');
    return { pagina: (l.pathname + l.search + l.hash).slice(0, 300), modulo: MODS[seg] || (seg ? seg : 'Inicio'), titulo: t };
  }
  var TIPOS = [['falla', 'Algo no funciona'], ['mejora', 'Mejorar algo que existe'], ['idea', 'Idea nueva']];
  var IMPACTOS = [['bloquea', 'Me bloquea'], ['tiempo', 'Me quita tiempo'], ['deseable', 'Sería bueno tenerlo']];
  var ESTADOS = { nueva: ['Recibida', '#475467', '#F2F4F7'], revision: ['En revisión', '#7A4D00', '#FFF6E0'], planeada: ['Planeada', '#1E4E8C', '#E8F0FB'], desarrollo: ['En desarrollo', '#5B3D99', '#F1ECFB'], lista: ['Lista', '#1F6B1F', '#E6F4E1'], descartada: ['Descartada', '#B42318', '#FEECEB'] };
  var css = '.mejb{position:fixed;left:22px;bottom:78px;z-index:9997;width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:#2F3A1F;box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.mejb:hover{background:#F3F8EC}.mejb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mejb:focus-visible{outline:3px solid #9BC53D;outline-offset:2px}'
    + '.mejd{border:0;border-radius:16px;padding:0;width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 32px);box-shadow:0 18px 50px rgba(0,0,0,.25);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1D2939}'
    + '.mejd::backdrop{background:rgba(16,24,40,.45)}.mejd .mh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:16px 18px 6px}.mejd h3{margin:0;font-size:18px;color:#2F3A1F}'
    + '.mejd .mx{border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#667085;padding:4px 8px}.mejd .mt{display:flex;gap:6px;padding:4px 18px 10px}'
    + '.mejd .mt button{border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:6px 14px;font:600 13.5px system-ui,sans-serif;cursor:pointer;color:#344054}.mejd .mt button[aria-pressed=true]{background:#2F3A1F;border-color:#2F3A1F;color:#fff}'
    + '.mejd form{padding:0!important;margin:0!important;width:auto!important}.mejd .mb{padding:4px 18px 18px;overflow:auto;max-height:calc(100vh - 140px)}.mejd label.mlab{display:block;font-size:13px;font-weight:600;color:#475467;margin:10px 0 6px}'
    + '.mejd textarea{width:100%;box-sizing:border-box;min-height:110px;border:1px solid #D0D5DD;border-radius:10px;padding:10px 12px;font:inherit;resize:vertical}.mejd textarea:focus{outline:2px solid #9BC53D;border-color:#9BC53D}'
    + '.mejd .mop{display:flex;flex-wrap:wrap;gap:8px}.mejd .mop label{display:flex;align-items:center;gap:6px;border:1px solid #D0D5DD;border-radius:10px;padding:9px 12px;cursor:pointer;font-size:14px;background:#fff}'
    + '.mejd .mop input{margin:0;width:16px;height:16px;accent-color:#2F3A1F}.mejd .mop label:has(input:checked){border-color:#2F3A1F;background:#F3F8EC;font-weight:600}'
    + '.mejd .mdonde{font-size:12.5px;color:#667085;margin-top:10px}.mejd .menv{margin-top:14px;width:100%;height:44px;border:0;border-radius:10px;background:#2F3A1F;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}.mejd .menv:disabled{opacity:.6;cursor:default}'
    + '.mejd .mmsg{margin-top:10px;border-radius:10px;padding:10px 12px;font-size:14px}.mejd .mmsg.ok{background:#E6F4E1;color:#1F6B1F}.mejd .mmsg.mal{background:#FEECEB;color:#B42318}'
    + '.mejd .mit{border:1px solid #EAECF0;border-radius:12px;padding:10px 12px;margin-bottom:8px}.mejd .mit p{margin:4px 0 0;white-space:pre-wrap}.mejd .mit small{color:#667085}.mejd .mest{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px}'
    + '.mejd .mconvb{margin-top:8px;border:1px solid #D0D5DD;background:#fff;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;color:#344054}.mejd .mnuevo{background:#FFF4E2;color:#B25E00;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;margin-left:6px}'
    + '.mejd .mhilo{display:flex;flex-direction:column;gap:6px;margin:10px 0 8px;max-height:300px;overflow:auto}.mejd .mmsj{max-width:85%;background:#F2F4F7;border-radius:12px;padding:8px 11px;white-space:pre-wrap;font-size:14px}.mejd .mmsj.yo{align-self:flex-end;background:#E8F2DC}.mejd .mmsj small{display:block;font-size:11.5px;color:#667085;margin-bottom:2px}'
    + '.mejd .menvm{display:flex;gap:8px;align-items:flex-end}.mejd .menvm textarea{min-height:46px;flex:1}.mejd .menvm button{height:44px;border:0;border-radius:10px;background:#2F3A1F;color:#fff;font:600 14px system-ui,sans-serif;padding:0 16px;cursor:pointer}.mejd .menvm button:disabled{opacity:.6}'
    + '.mejd .mres{margin-top:6px;background:#F9FAFB;border-radius:8px;padding:8px 10px;font-size:14px}.mejd .mvac{color:#667085;text-align:center;padding:24px 0}@media print{.mejb,.mejd{display:none!important}}';
  var dlg = null, vista = 'nueva', ctx = null, conv = null;
  function montarEstilo() { if (document.getElementById('mej-css')) return; var st = document.createElement('style'); st.id = 'mej-css'; st.textContent = css; document.head.appendChild(st); }
  function abrir(v, id) {
    if (!sesion()) return; montarEstilo(); ctx = dondeEstoy(); vista = v || 'nueva'; conv = id ? Number(id) : null;
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'mejd'; dlg.setAttribute('aria-labelledby', 'mejT'); document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); var b = e.target.closest('[data-mv]'); if (b) { vista = b.dataset.mv; pintar(); } if (e.target.closest('.mx')) dlg.close(); }); }
    pintar(); if (!dlg.open) dlg.showModal();
  }
  function pintar() {
    dlg.innerHTML = '<div class="mh"><h3 id="mejT">💡 Sugerir una mejora</h3><button type="button" class="mx" aria-label="Cerrar">×</button></div>'
      + '<div class="mt" role="group" aria-label="Sección"><button type="button" data-mv="nueva" aria-pressed="' + (vista === 'nueva') + '">Nueva sugerencia</button><button type="button" data-mv="mias" aria-pressed="' + (vista === 'mias') + '">Mis solicitudes</button></div>'
      + '<div class="mb" id="mejB"></div>';
    var b = dlg.querySelector('#mejB');
    if (vista === 'nueva') {
      var op = function (n, l, def) { return '<div class="mop" role="radiogroup">' + l.map(function (x) { return '<label><input type="radio" name="' + n + '" value="' + x[0] + '"' + (x[0] === def ? ' checked' : '') + '> ' + esc(x[1]) + '</label>'; }).join('') + '</div>'; };
      b.innerHTML = '<form id="mejF"><label class="mlab" for="mejTx">¿Qué te gustaría mejorar?</label><textarea id="mejTx" maxlength="4000" placeholder="Cuéntanos qué pasa o qué necesitas, y para qué te serviría." required></textarea>'
        + '<label class="mlab">Tipo</label>' + op('mtipo', TIPOS, 'mejora') + '<label class="mlab">¿Qué tanto te afecta?</label>' + op('mimp', IMPACTOS, 'tiempo')
        + '<div class="mdonde">Se envía con la página donde estás: <b>' + esc(ctx.modulo) + '</b>' + (ctx.titulo ? ' · ' + esc(ctx.titulo) : '') + '</div>'
        + '<button type="submit" class="menv" id="mejE">Enviar sugerencia</button><div id="mejM" role="status" aria-live="polite"></div></form>';
      setTimeout(function () { var t = dlg.querySelector('#mejTx'); if (t) t.focus(); }, 30);
      dlg.querySelector('#mejF').onsubmit = function (e) { e.preventDefault(); var tx = dlg.querySelector('#mejTx').value.trim(), m = dlg.querySelector('#mejM');
        if (tx.length < 5) { m.innerHTML = '<div class="mmsg mal">Cuéntanos un poco más de la mejora.</div>'; return; }
        var bt = dlg.querySelector('#mejE'); bt.disabled = true; bt.textContent = 'Enviando…';
        var dev = (window.innerWidth < 760 ? 'Celular' : 'Computador') + ' · ' + window.innerWidth + 'px · ' + navigator.userAgent.slice(0, 200);
        rpc('mejora_crear', { p_texto: tx, p_tipo: (dlg.querySelector('[name=mtipo]:checked') || {}).value || 'mejora', p_impacto: (dlg.querySelector('[name=mimp]:checked') || {}).value || 'tiempo',
          p_pagina: ctx.pagina, p_modulo: ctx.modulo, p_dispositivo: dev })
          .then(function () { dlg.querySelector('#mejTx').value = ''; m.innerHTML = '<div class="mmsg ok"><b>¡Gracias!</b> Recibimos tu sugerencia. Te avisamos en la campana cuando cambie de estado; puedes seguirla en «Mis solicitudes».</div>'; })
          .catch(function (er) { m.innerHTML = '<div class="mmsg mal">' + esc(er.message) + '</div>'; })
          .then(function () { bt.disabled = false; bt.textContent = 'Enviar sugerencia'; }); };
    } else {
      b.innerHTML = '<p class="mvac">Cargando…</p>';
      rpc('mejoras_mias').then(function (l) {
        if (!l || !l.length) { b.innerHTML = '<p class="mvac">Aún no has enviado sugerencias.</p>'; return; }
        var tx = function (lst, k) { var x = lst.filter(function (y) { return y[0] === k; })[0]; return x ? x[1] : k; };
        b.innerHTML = l.map(function (x) { var e = ESTADOS[x.estado] || [x.estado, '#475467', '#F2F4F7'];
          return '<div class="mit" data-mid="' + x.id + '"><span class="mest" style="color:' + e[1] + ';background:' + e[2] + '">' + esc(e[0]) + '</span> <small>#' + x.id + ' · ' + esc(tx(TIPOS, x.tipo)) + ' · ' + esc(x.modulo || '') + ' · '
            + new Date(x.creado_en).toLocaleDateString('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short' }) + '</small><p>' + esc(x.texto) + '</p>'
            + (x.respuesta ? '<div class="mres"><b>Respuesta:</b> ' + esc(x.respuesta) + '</div>' : '')
            + '<button type="button" class="mconvb" data-conv="' + x.id + '" aria-expanded="' + (conv === x.id) + '">💬 Conversación (' + (x.n_msgs || 0) + ')' + (x.ult_otro ? '<span class="mnuevo">Te respondieron</span>' : '') + '</button>'
            + '<div class="mconv" id="mconv-' + x.id + '"' + (conv === x.id ? '' : ' hidden') + '></div></div>'; }).join('');
        if (conv) { abrirConv(conv); var it = b.querySelector('[data-mid="' + conv + '"]'); if (it) it.scrollIntoView({ block: 'start' }); }
      }).catch(function (er) { b.innerHTML = '<div class="mmsg mal">' + esc(er.message) + '</div>'; });
    }
  }
  /* Conversación de una sugerencia con la Coordinación de procesos */
  function hiloHtml(l) {
    return (l.length ? l.map(function (m) { return '<div class="mmsj' + (m.mio ? ' yo' : '') + '"><small>' + esc(m.mio ? 'Tú' : (m.nombre || '') + (m.gestor ? ' · Coordinación' : '')) + ' · '
      + new Date(m.creado_en).toLocaleString('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '</small>' + esc(m.texto) + '</div>'; }).join('')
      : '<p class="mvac" style="padding:6px 0">Aún no hay comentarios. Escribe si quieres explicar mejor tu idea.</p>');
  }
  function pintarConv(id, l) { var c = dlg && dlg.querySelector('#mconv-' + id); if (!c) return;
    c.innerHTML = '<div class="mhilo">' + hiloHtml(l) + '</div><div class="menvm"><textarea maxlength="4000" placeholder="Escribe a la Coordinación de procesos…" aria-label="Comentario"></textarea><button type="button" data-env="' + id + '">Enviar</button></div><div class="mcm" role="status" aria-live="polite"></div>';
    var h = c.querySelector('.mhilo'); h.scrollTop = h.scrollHeight;
    var bt = c.querySelector('[data-env]'), ta = c.querySelector('textarea');
    bt.onclick = function () { var t = ta.value.trim(); if (!t) { ta.focus(); return; } bt.disabled = true;
      rpc('mejora_comentar', { p_id: id, p_texto: t }).then(function (nl) { pintarConv(id, nl || []); var cb = dlg.querySelector('[data-conv="' + id + '"]'); if (cb) cb.innerHTML = '💬 Conversación (' + (nl || []).length + ')'; })
        .catch(function (er) { bt.disabled = false; c.querySelector('.mcm').innerHTML = '<div class="mmsg mal">' + esc(er.message) + '</div>'; }); };
  }
  function abrirConv(id) { var c = dlg && dlg.querySelector('#mconv-' + id); if (!c) return; c.hidden = false; c.innerHTML = '<p class="mvac" style="padding:6px 0">Cargando…</p>';
    var cb = dlg.querySelector('[data-conv="' + id + '"]'); if (cb) cb.setAttribute('aria-expanded', 'true');
    rpc('mejora_mensajes', { p_id: id }).then(function (l) { pintarConv(id, l || []); }).catch(function (er) { c.innerHTML = '<div class="mmsg mal">' + esc(er.message) + '</div>'; }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.mejd [data-conv]'); if (!b) return; var id = Number(b.dataset.conv), c = dlg.querySelector('#mconv-' + id);
    if (c && !c.hidden) { c.hidden = true; b.setAttribute('aria-expanded', 'false'); conv = null; } else { conv = id; abrirConv(id); } });
  window.TribuMejora = { abrir: abrir };
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.tribu === 'mejora-abrir') abrir(e.data.id ? 'mias' : undefined, e.data.id); });
  function boton() {
    if (enPestanas || document.querySelector('.mejb') || !sesion() || !document.body) return;
    montarEstilo(); var b = document.createElement('button'); b.type = 'button'; b.className = 'mejb'; b.title = 'Sugerir una mejora de la app'; b.setAttribute('aria-label', b.title);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z"/></svg>';
    b.onclick = function () { abrir(); }; document.body.appendChild(b);
  }
  function iniciar() { boton(); setTimeout(boton, 3000); window.addEventListener('storage', function (e) { if (e.key === CLAVE) boton(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
