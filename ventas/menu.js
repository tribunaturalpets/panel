/* Menú lateral de Ventas (mismo estilo de los demás módulos).
   Las secciones de Ventas son páginas aparte: este archivo pone el menú en cada una.
   - Si la página ya tiene su propio menú a la izquierda (Cotizador, Comisiones, Bitácora), agrega arriba el grupo «Ventas».
   - Si no tiene (Inicio, Punto de venta, Cupones, Indicadores), arma la columna del menú a la izquierda.
   Lo que cada persona ve depende de sus permisos (ventas_accesos). */
(function () {
  var URL = 'https://qmtbjeexervjkmjflfnl.supabase.co', PUB = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', KEY = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ''; return s.slice(0, s.lastIndexOf('/') + 1); })();
  var I = function (p) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  // [carpeta, nombre, ícono, permiso]
  var ITEMS = [
    ['ecommerce/', 'Inicio', I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'), ''],
    ['cotizador/', 'Cotizador', I('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/>'), 'ecommerce'],
    ['comisiones/', 'Comisiones', I('<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'), 'ecommerce'],
    ['bitacora-ecommerce/', 'Bitácora', I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), 'ecommerce'],
    ['recaudo/', 'Punto de venta', I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>'), 'pv'],
    ['cupones/', 'Cupones de saldo a favor', I('<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'), 'cupones'],
    ['indicadores/', 'Indicadores', I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'), 'indicadores'],
    ['bitacora/', 'Bitácora anterior', I('<path d="M6 3h11a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18M12 8h4M12 12h4"/>'), 'ecommerce']
  ];
  var rel = location.pathname.replace(/index\.html$/, ''), actual = (ITEMS.filter(function (x) { return rel.indexOf('/ventas/' + x[0]) >= 0; })[0] || [''])[0];
  var puede = function (ac, p) { return !p || (p === 'pv' ? !!(ac.recaudo_pv || ac.recaudo_pv_recibir) : !!ac[p]); };

  var css = document.createElement('style');
  css.textContent = '.vm{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;padding:10px 12px;border-radius:10px;color:var(--texto,#313030);font-size:14.5px;font-weight:500;text-decoration:none;border:0;background:none}'
    + '.vm .ico{width:18px;height:18px;color:var(--gris,#676565);flex:none}.vm:hover{background:var(--azulf);color:var(--azul)}.vm:hover .ico{color:var(--azul)}'
    + '.vm[aria-current="page"]{background:var(--azulf);color:var(--azul);font-weight:600;box-shadow:inset 3px 0 0 var(--azul)}.vm[aria-current="page"] .ico{color:var(--azul)}'
    + '.vm[hidden]{display:none!important}.vmsep{display:block;height:1px;background:var(--borde,#E3E6DD);margin:10px 6px 2px}'
    + '.vlay{display:grid;grid-template-columns:232px minmax(0,1fr);align-items:stretch;min-height:calc(100vh - 62px)}'
    + '.vside{background:#fff;border-right:1px solid var(--borde,#E3E6DD)}.vside nav{position:sticky;top:0;display:flex;flex-direction:column;gap:2px;padding:14px 12px 24px;max-height:100vh;overflow-y:auto}'
    + '.vside .stit,.vstit{display:block;font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--gris,#676565);padding:12px 12px 4px}'
    + '.vside .tb-volver{align-self:flex-start;margin:2px 4px 10px}.vcol{min-width:0}.vcol>.home{margin-top:3vh}'
    + '@media (max-width:820px){.vlay{grid-template-columns:minmax(0,1fr);min-height:0}.vside{border-right:0;border-bottom:1px solid var(--borde,#E3E6DD)}'
    + '.vside nav{position:static;flex-direction:row;overflow-x:auto;padding:8px 10px;gap:4px;max-height:none}.vside .stit,.vstit{display:none!important}.vside .tb-volver{margin:0 4px 0 0;white-space:nowrap;align-self:center}'
    + 'nav .vm{width:auto;white-space:nowrap;padding:9px 12px}nav .vm[aria-current="page"]{box-shadow:inset 0 -3px 0 var(--azul)}.vmsep{display:none}}';
  document.head.appendChild(css);

  var enlaces = function () {
    return ITEMS.map(function (x) {
      return '<a class="vm" href="' + BASE + x[0] + '" data-vp="' + x[3] + '" title="' + x[1] + '"' + (x[0] === actual ? ' aria-current="page"' : '') + (x[3] && x[3] !== 'ecommerce' && x[0] !== actual ? ' hidden' : '') + '>' + x[2] + '<span class="lt">' + x[1] + '</span></a>';
    }).join('');
  };
  var VOLVER = '<a class="tb-volver" href="' + BASE + '../" title="Volver a todas las apps"><span class="tb-fl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></span>Apps</a>';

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
      lay.innerHTML = '<aside class="vside"><nav aria-label="Secciones de Ventas">' + VOLVER + '<span class="stit">Ventas</span>' + enlaces() + '</nav></aside><div class="vcol"></div>';
      var col = lay.querySelector('.vcol'), n = head.nextSibling;
      while (n) { var sig = n.nextSibling; if (!(n.id === 'imp' || n.tagName === 'SCRIPT')) col.appendChild(n); n = sig; }   // #imp (lo que se imprime) se queda aparte
      app.appendChild(lay);
      [].forEach.call(col.querySelectorAll('.miga'), function (m) { m.remove(); });   // el «volver» ya está en el menú
    }
  }
  function permisos(ac) {
    [].forEach.call(document.querySelectorAll('.vm[data-vp]'), function (a) { a.hidden = !puede(ac, a.dataset.vp) && a.getAttribute('aria-current') !== 'page'; });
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { montar(); cargarPermisos(); }); else { montar(); cargarPermisos(); }
})();
