/* Menú lateral de Ventas (mismo estilo de los demás módulos).
   Las secciones de Ventas son páginas aparte: este archivo pone el menú en cada una.
   - Si la página ya tiene su propio menú a la izquierda (Cotizador, Comisiones, Bitácora), agrega arriba el grupo «Ventas».
   - Si no tiene (Inicio, Punto de venta, Cupones, Indicadores), arma la columna del menú a la izquierda.
   Lo que cada persona ve depende de sus permisos (ventas_accesos). */
(function () {
  var URL = 'https://qmtbjeexervjkmjflfnl.supabase.co', PUB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', KEY = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ''; return s.slice(0, s.lastIndexOf('/') + 1); })();
  if (!window.__tribuScroll && BASE) { var sc = document.createElement('script'); sc.src = BASE + '../comun/scroll.js'; document.head.appendChild(sc); }   // conservar el desplazamiento al redibujar
  var I = function (p) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  // [carpeta, nombre, ícono, permiso, grupo]
  var ITEMS = [
    ['ecommerce/', 'Inicio', I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'), '', ''],
    ['cotizador/', 'Cotizador', I('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/>'), 'ecommerce', 'vender'],
    ['pedidos/', 'Pedidos de venta', I('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h7M9 17h5"/>'), 'pedidos', 'pedidos'],
    ['mascotas/', 'Mascotas de leads', I('<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M12 12c-3 0-6 3.5-6 6 0 1.5 1.2 2.5 2.7 2.5 1.2 0 2.1-.7 3.3-.7s2.1.7 3.3.7c1.5 0 2.7-1 2.7-2.5 0-2.5-3-6-6-6z"/>'), 'pedidos', 'vender'],
    ['clientes/', 'Clientes', I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14.5a6.5 6.5 0 013.5 5.5"/>'), 'ecommerce', 'vender'],
    ['calculadora/', 'Calculadora', I('<path d="M3 12h18"/><path d="M5 12a7 7 0 0014 0"/><path d="M9 21h6"/><path d="M9 8c0-1.5 1-2 1-3.5M14 8c0-1.5 1-2 1-3.5"/>'), 'ecommerce', 'vender'],
    ['pagos/', 'Validación de pagos', I('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M8 15l2 2 4-4"/>'), 'pagos', 'pedidos'],
    ['productos/', 'Productos', I('<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>'), 'productos', 'analisis'],
    ['comisiones/', 'Comisiones', I('<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'), 'ecommerce', 'equipo'],
    ['bitacora-ecommerce/', 'Bitácora', I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), 'ecommerce', 'equipo'],
    ['cobros-treli/', 'Suscripciones Treli', I('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M16 15h2"/><path d="M7 15l2-2M7 13l2 2"/>'), 'treli', 'pedidos'],
    ['forecast/', 'Forecast', I('<path d="M3 3v18h18"/><path d="M7 14l3-3 3 2 4-5"/><path d="M17 8l3-2" stroke-dasharray="2 2"/>'), 'forecast', 'analisis'],
    ['recaudo/', 'Punto de venta', I('<path d="M3 21h18M5 21V11M19 21V11M3 8l2-5h14l2 5a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0z"/><path d="M9 21v-5h6v5"/>'), 'pv', 'pedidos'],   // tienda con toldo (el mismo ícono de «Punto de venta» en la Bitácora)
    ['cupones/', 'Cupones', I('<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'), 'cupones', 'pedidos'],
    ['indicadores/', 'Indicadores', I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'), 'indicadores', 'analisis'],
    ['bitacora/', 'Bitácora (anterior)', I('<path d="M6 3h11a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18M12 8h4M12 12h4"/>'), 'ecommerce', 'equipo']
  ];
  // Grupos del menú (se pueden plegar; el de la sección abierta siempre queda abierto)
  var GRUPOS = [['vender', 'Vender'], ['pedidos', 'Pedidos y pagos'], ['equipo', 'Equipo'], ['analisis', 'Análisis y catálogo']];
  var KC = 'ventas-menu-plegados', plegados = (function () { try { return JSON.parse(localStorage.getItem(KC) || '[]'); } catch (e) { return []; } })();
  // La página de Inicio (ecommerce/) es la principal: tiene el menú fijo y abre cada sección a la derecha, sin recargar el menú
  var SHELL = !!window.__ventasShell;
  var EMB = !SHELL && (function () { try { return window.parent !== window && !!window.parent.__ventasShell; } catch (e) { return false; } })();
  var rel = location.pathname.replace(/index\.html$/, ''), actual = (ITEMS.filter(function (x) { return rel.indexOf('/ventas/' + x[0]) >= 0; })[0] || [''])[0];
  var relDe = function (path) { var i = path.indexOf('/ventas/'); return i < 0 ? '' : path.slice(i + 8).replace(/index\.html$/, ''); };
  var B2B = /[?&]b2b=1/.test(location.search);   // abierta desde el módulo B2B: se queda suelta, con solo lo que la persona puede ver
  // Validar pagos (?cont=1) es una página de Contabilidad: se abre suelta, sin el menú de Ventas
  if (!SHELL && !EMB && /[?&](cont=1|vista=validar)\b/.test(location.search) && actual === 'pagos/') return;
  if (!SHELL && !EMB && !B2B && actual && actual !== 'ecommerce/') {   // abierta suelta (un enlace, un favorito): se abre dentro de la principal
    location.replace(BASE + 'ecommerce/#/' + relDe(location.pathname) + location.search + location.hash); return;
  }
  if (EMB) {   // dentro de la principal: sin encabezado ni «volver», el menú lo pone la principal
    document.documentElement.classList.add('v-emb');
    var c0 = document.createElement('style');
    c0.textContent = '.v-emb header.lh{display:none!important}.v-emb a.tb-volver,.v-emb a.lnback,.v-emb .miga{display:none!important}.v-emb .ghlay,.v-emb .blay{min-height:100vh}'
      + '.v-emb #app:not([hidden]){min-height:100vh}.v-emb body{background-attachment:scroll}';
    document.head.appendChild(c0);
    return;
  }
  var puede = function (ac, p) { return !p || (p === 'pv' ? !!(ac.recaudo_pv || ac.recaudo_pv_recibir) : !!ac[p]); };

  var css = document.createElement('style');
  css.textContent = '.vm{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;padding:8px 12px;border-radius:10px;color:var(--texto,#313030);font-size:14px;font-weight:500;text-decoration:none;border:0;background:none}'
    + '.vm .ico{width:18px;height:18px;color:var(--gris,#676565);flex:none}.vm:hover{background:var(--azulf);color:var(--azul)}.vm:hover .ico{color:var(--azul)}'
    + '.vm[aria-current="page"]{background:var(--azulf);color:var(--azul);font-weight:600;box-shadow:inset 3px 0 0 var(--azul)}.vm[aria-current="page"] .ico{color:var(--azul)}'
    + '.vg{display:flex;flex-direction:column;gap:1px}.vg[hidden]{display:none!important}.vgb{display:flex;flex-direction:column;gap:1px}.vg.plegado .vgb{display:none}'
    + '.vgh{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:none;cursor:pointer;font:inherit;font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--gris,#676565);padding:12px 12px 4px;border-radius:8px;text-align:left}'
    + '.vgh:hover{color:var(--azul)}.vgh svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;transition:transform .15s}.vg.plegado .vgh svg{transform:rotate(-90deg)}'
    + '.vm[hidden]{display:none!important}.vmsep{display:block;height:1px;background:var(--borde,#E3E6DD);margin:10px 6px 2px}'
    + '.vlay{display:grid;grid-template-columns:232px minmax(0,1fr);align-items:stretch;min-height:calc(100vh - 62px)}'
    + '.vside{background:#fff;border-right:1px solid var(--borde,#E3E6DD)}.vside nav{position:sticky;top:0;display:flex;flex-direction:column;gap:2px;padding:14px 12px 24px;max-height:100vh;overflow-y:auto}'
    + '.vside .stit,.vstit{display:block;font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--gris,#676565);padding:12px 12px 4px}'
    + '.vside .tb-volver{align-self:flex-start;margin:2px 4px 10px}.vcol{min-width:0}.vcol>.home{margin-top:3vh}'
    + '@media (max-width:820px){.vlay{grid-template-columns:minmax(0,1fr);min-height:0}.vside{border-right:0;border-bottom:1px solid var(--borde,#E3E6DD)}'
    + '.vside nav{position:static;flex-direction:row;overflow-x:auto;padding:8px 10px;gap:4px;max-height:none}.vside .stit,.vstit{display:none!important}.vside .tb-volver{margin:0 4px 0 0;white-space:nowrap;align-self:center}'
    + 'nav .vm{width:auto;white-space:nowrap;padding:9px 12px}.vg,.vgb,.vg.plegado .vgb{display:contents}.vgh{display:none}nav .vm[aria-current="page"]{box-shadow:inset 0 -3px 0 var(--azul)}.vmsep{display:none}}'
    + '.vframe{display:block;width:100%;border:0;background:var(--fondo,#F6F8F2)}.vframe[hidden]{display:none}.vcol.con-marco>:not(.vframe){display:none!important}.v-shell .vcol{min-width:0}'
    + '.vtop{display:flex;align-items:center;justify-content:space-between;gap:6px}.vtop .stit{padding-right:0}'
    + '.vtog{flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border:1px solid var(--borde,#E3E6DD);border-radius:8px;background:#fff;color:var(--gris,#676565);cursor:pointer;padding:0}'
    + '.vtog:hover{color:var(--azul);border-color:var(--azul)}.vtog svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}'
    + '@media (min-width:821px){.vlay{transition:grid-template-columns .15s}.vlay.mini{grid-template-columns:64px minmax(0,1fr)}.vlay.mini .vside nav{padding:12px 8px 24px;align-items:center}'
    + '.vlay.mini .vtop{flex-direction:column}.vlay.mini .vtop .stit,.vlay.mini .vgh,.vlay.mini .vm .lt,.vlay.mini .tb-volver .vtxt{display:none!important}.vlay.mini .vtog svg{transform:rotate(180deg)}'
    + '.vlay.mini .vm{justify-content:center;width:44px;padding:10px 0}.vlay.mini .vm .ico{width:20px;height:20px}.vlay.mini .vg.plegado .vgb{display:flex}'
    + '.vlay.mini .vg{border-top:1px solid var(--borde,#E3E6DD);margin-top:6px;padding-top:6px;align-items:center}.vlay.mini .tb-volver{margin:2px 0 8px}}'
    + '@media (max-width:820px){.vtog{display:none}}'
    + '@media print{.vside,.vm,.vstit,.vmsep{display:none!important}.vlay{display:block}}';
  document.head.appendChild(css);

  var enlace = function (x) {
    return '<a class="vm" href="' + BASE + x[0] + '" data-vp="' + x[3] + '" title="' + x[1] + '"' + (x[0] === actual ? ' aria-current="page"' : '') + (x[3] && x[3] !== 'ecommerce' && x[0] !== actual ? ' hidden' : '') + '>' + x[2] + '<span class="lt">' + x[1] + '</span></a>';
  };
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var enlaces = function () {
    return ITEMS.filter(function (x) { return !x[4]; }).map(enlace).join('') + GRUPOS.map(function (g) {
      var its = ITEMS.filter(function (x) { return x[4] === g[0]; }), conActual = its.some(function (x) { return x[0] === actual; });
      var pleg = !conActual && plegados.indexOf(g[0]) >= 0;
      return '<div class="vg' + (pleg ? ' plegado' : '') + '" data-g="' + g[0] + '"><button type="button" class="vgh" aria-expanded="' + !pleg + '">' + g[1] + CHEV + '</button><div class="vgb">' + its.map(enlace).join('') + '</div></div>';
    }).join('');
  };
  // plegar o desplegar un grupo (se recuerda en este navegador)
  document.addEventListener('click', function (ev) {
    var h = ev.target.closest && ev.target.closest('.vgh'); if (!h) return;
    var g = h.parentNode, k = g.dataset.g, pleg = !g.classList.contains('plegado');
    g.classList.toggle('plegado', pleg); h.setAttribute('aria-expanded', String(!pleg));
    plegados = plegados.filter(function (x) { return x !== k; }); if (pleg) plegados.push(k);
    try { localStorage.setItem(KC, JSON.stringify(plegados)); } catch (e) {}
  });
  var abrirGrupoDe = function (a) { var g = a && a.closest('.vg'); if (g && g.classList.contains('plegado')) { g.classList.remove('plegado'); g.querySelector('.vgh').setAttribute('aria-expanded', 'true'); } };
  var VOLVER = '<a class="tb-volver" href="' + BASE + '../" title="Volver a todas las apps"><span class="tb-fl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></span><span class="vtxt">Apps</span></a>';
  var KM = 'ventas-menu-mini', mini = false; try { mini = localStorage.getItem(KM) === '1'; } catch (e) {}
  var TOG = '<button type="button" class="vtog" title="Reducir menú" aria-label="Reducir menú"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/></svg></button>';

  function montar() {
    var app = document.getElementById('app'); if (!app || document.querySelector('.vm')) return;
    var nav = app.querySelector('.side nav, nav.bnav, nav.lnv');
    if (nav) {
      // menú propio de la página: el «volver a Ecommerce» pasa a ser «Apps» y arriba va el grupo Ventas
      var back = nav.querySelector('a.tb-volver, a.lnback');
      if (back) { back.href = BASE + '../'; back.title = 'Volver a todas las apps'; var t = back.querySelector('.lt'); if (t) t.textContent = 'Apps'; else back.lastChild.textContent = 'Apps'; }
      var grupo = document.createElement('div'); grupo.style.display = 'contents';
      grupo.innerHTML = '<span class="vstit stit">Ventas</span>' + enlaces() + '<span class="vmsep" aria-hidden="true"></span>';
      nav.insertBefore(grupo, back ? back.nextSibling : nav.firstChild);
    } else {
      // sin menú propio: columna a la izquierda con el contenido a la derecha
      var head = app.querySelector('header.lh'); if (!head) return;
      var lay = document.createElement('div'); lay.className = 'vlay';
      lay.innerHTML = '<aside class="vside"><nav aria-label="Secciones de Ventas">' + VOLVER + '<div class="vtop"><span class="stit">Ventas</span>' + TOG + '</div>' + enlaces() + '</nav></aside><div class="vcol"></div>';
      var tog = lay.querySelector('.vtog'), ponMini = function (m) { mini = m; lay.classList.toggle('mini', m); var t = m ? 'Ampliar menú' : 'Reducir menú'; tog.title = t; tog.setAttribute('aria-label', t); tog.setAttribute('aria-expanded', String(!m)); };
      ponMini(mini);
      tog.addEventListener('click', function () { ponMini(!mini); try { localStorage.setItem(KM, mini ? '1' : '0'); } catch (e) {} window.dispatchEvent(new Event('resize')); });
      var col = lay.querySelector('.vcol'), n = head.nextSibling;
      while (n) { var sig = n.nextSibling; if (!(n.id === 'imp' || n.tagName === 'SCRIPT')) col.appendChild(n); n = sig; }   // #imp (lo que se imprime) se queda aparte
      app.appendChild(lay);
      [].forEach.call(col.querySelectorAll('.miga'), function (m) { m.remove(); });   // el «volver» ya está en el menú
    }
  }
  function permisos(ac) {
    [].forEach.call(document.querySelectorAll('.vm[data-vp]'), function (a) { a.hidden = (!puede(ac, a.dataset.vp) || (B2B && !a.dataset.vp)) && a.getAttribute('aria-current') !== 'page'; });   // desde B2B no se muestra el Inicio de Ecommerce
    [].forEach.call(document.querySelectorAll('.vg'), function (g) { g.hidden = !g.querySelector('.vm:not([hidden])'); });
  }
  function token() { try { var t = JSON.parse(localStorage.getItem(KEY) || 'null'); return t && t.access_token ? t : null; } catch (e) { return null; } }
  var intentos = 0;
  function cargarPermisos() {
    var t = token(); if (!t) { if (++intentos < 120) setTimeout(cargarPermisos, 1000); return; }
    var uid = t.user && t.user.id, k = 'ventas-menu-acc';
    try { var c = JSON.parse(sessionStorage.getItem(k) || 'null'); if (c && c.uid === uid && Date.now() - c.t < 10 * 60e3) { permisos(c.ac); return; } } catch (e) {}
    fetch(URL + '/rest/v1/rpc/ventas_accesos', { method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + t.access_token, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (ac) { if (!ac) return; permisos(ac); try { sessionStorage.setItem(k, JSON.stringify({ uid: uid, t: Date.now(), ac: ac })); } catch (e) {} })
      .catch(function () {});
  }
  function shell() {
    // Cada sección que se abre queda en su propio marco: al volver a ella se ve como se dejó (desplazamiento, filtros, formularios), sin recargarla
    document.documentElement.classList.add('v-shell');
    var col = document.querySelector('.vcol'); if (!col) return;
    var marcos = {}, actualFr = null;
    var nombreDe = function (r) { var x = ITEMS.filter(function (i) { return r.indexOf(i[0]) === 0; })[0]; return x ? x[1] : ''; };
    var seccion = function (r) { return ((r || 'ecommerce/').split(/[?#]/)[0].split('/')[0] || 'ecommerce') + '/'; };
    var marcar = function (r) { var k0 = seccion(r);
      [].forEach.call(document.querySelectorAll('.vm'), function (a) { if (a.getAttribute('href').slice(BASE.length) === k0) { a.setAttribute('aria-current', 'page'); abrirGrupoDe(a); } else a.removeAttribute('aria-current'); }); };
    var alto = function () { if (!actualFr) return; actualFr.style.height = Math.max(320, window.innerHeight - actualFr.getBoundingClientRect().top) + 'px'; };
    var mostrar = function (fr) { Object.keys(marcos).forEach(function (k) { marcos[k].hidden = marcos[k] !== fr; }); actualFr = fr; };
    var marco = function (k) {
      if (marcos[k]) return marcos[k];
      var fr = document.createElement('iframe'); fr.setAttribute('allow', 'camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen'); fr.className = 'vframe'; fr.title = 'Sección de Ventas'; fr.hidden = true; col.appendChild(fr); marcos[k] = fr;
      // al navegar dentro del marco (por un enlace de la sección), el menú y la dirección se actualizan
      fr.addEventListener('load', function () { if (fr !== actualFr) return; try { var w = fr.contentWindow, r = relDe(w.location.pathname) + w.location.search + w.location.hash;
        if (!r || r.indexOf('ecommerce/') === 0) { abrir(''); return; } marcar(r); document.title = 'Tribu · ' + (nombreDe(r) || 'Ventas'); history.replaceState(null, '', '#/' + r); } catch (e) {} alto(); });
      return fr;
    };
    var abrir = function (r) {   // r: «cotizador/», «recaudo/?fecha=…» o '' para Inicio
      if (!r || r.indexOf('ecommerce/') === 0) { mostrar(null); col.classList.remove('con-marco'); marcar(''); document.title = 'Tribu · Ventas';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} window.scrollTo(0, 0); return; }
      var fr = marco(seccion(r)), dest = BASE + r;
      col.classList.add('con-marco'); mostrar(fr); marcar(r); alto();
      // la sección ya abierta se conserva; solo se carga si es nueva o si se pidió otra dirección dentro de ella (por ejemplo, otra fecha)
      var ya = fr.getAttribute('src'), enMarco = ''; try { enMarco = fr.contentWindow.location.href; } catch (e) {}
      if (!ya || (r.indexOf('?') >= 0 || r.indexOf('#') >= 0) && enMarco !== dest && ya !== dest) fr.setAttribute('src', dest);
      document.title = 'Tribu · ' + (nombreDe(r) || 'Ventas');
      try { var w = fr.contentWindow, rr = ya ? relDe(w.location.pathname) + w.location.search + w.location.hash : r; history.replaceState(null, '', '#/' + (rr || r)); } catch (e) { try { history.replaceState(null, '', '#/' + r); } catch (e2) {} }
    };
    document.querySelector('.vside').addEventListener('click', function (ev) { var a = ev.target.closest('a.vm'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault(); var r = a.getAttribute('href').slice(BASE.length), fr = marcos[seccion(r)];
      if (fr && fr === actualFr) { try { fr.contentWindow.location.reload(); } catch (e) {} return; }   // tocar la sección que ya se está viendo la recarga
      abrir(r); });
    window.addEventListener('resize', alto);
    window.addEventListener('hashchange', function () { var h = location.hash; if (h.indexOf('#/') === 0) abrir(decodeURIComponent(h.slice(2))); });
    var h = location.hash; if (h.indexOf('#/') === 0) abrir(decodeURIComponent(h.slice(2)));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { montar(); if (SHELL) shell(); cargarPermisos(); }); else { montar(); if (SHELL) shell(); cargarPermisos(); }
})();
