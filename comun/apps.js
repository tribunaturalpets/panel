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

  var ICO = {
    apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    ventas: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    produccion: '<path d="M3 21V10l6 4V10l6 4V5h6v16z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    logistica: '<path d="M1 7h13v10H1zM14 10h4l3 3v4h-7"/><circle cx="5.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    servicio: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19a3 3 0 01-3 3h-3"/>',
    contabilidad: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
    gestion: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 11l2 2 4-4"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14.5a6 6 0 013.5 5.5"/>'
  };
  // Mismo orden del inicio: Producci\u00f3n, Ventas, Log\u00edstica, Servicio al cliente, Contabilidad; Usuarios al final
  var APPS = [
    ['apps', '', 'Apps', 'Ir a la app principal'],
    ['produccion', 'produccion/', 'Producci\u00f3n', 'Ir a la app de Producci\u00f3n'],
    ['ventas', 'ventas/', 'Ventas', 'Ir a la app de Ventas'],
    ['logistica', 'logistica/', 'Log\u00edstica', 'Ir a la app de Log\u00edstica'],
    ['servicio', 'servicio/', 'Servicio', 'Ir a la app de Servicio al cliente'],
    ['contabilidad', 'logistica/?app=contabilidad', 'Contabilidad', 'Ir a Contabilidad'],
    ['gestion', 'gestion/', 'Gesti\u00f3n Humana', 'Ir a Gesti\u00f3n Humana'],
    ['usuarios', 'usuarios/', 'Usuarios', 'Usuarios, roles y permisos']
  ];

  // \u00bfEn qu\u00e9 app estamos y es su p\u00e1gina principal?
  var rel = decodeURI(location.pathname).slice(decodeURI(base.pathname).length).replace(/index\.html$/, '');
  var partes = rel.split('/').filter(Boolean);
  var actual = partes[0] || 'inicio';
  var esRaiz = partes.length <= 1;
  if (actual === 'logistica' && /[?&]app=b2b\b/.test(location.search)) { actual = 'ventas'; esRaiz = false; }
  if (actual === 'logistica' && /[?&]app=contabilidad\b/.test(location.search)) actual = 'contabilidad';

  // Mientras llegan los permisos no se muestran accesos que la persona quiz\u00e1 no tenga
  var est = document.createElement('style');
  est.textContent = 'nav.apps:not([data-apps]){visibility:hidden}nav.apps[data-apps="0"]{display:none!important}' +
    'nav.apps a[data-app]{color:var(--ac)!important;background:var(--af)!important;border-color:transparent!important}' +
    'nav.apps a[data-app]:hover{border-color:var(--ac)!important;background:#fff!important}nav.apps a[data-app] svg{stroke:currentColor}' +
    'nav.apps a[data-app=apps],nav.apps a[data-app=usuarios]{--ac:#374151;--af:#EEF0F3}nav.apps a[data-app=produccion]{--ac:#8C1D2B;--af:#FBEBED}' +
    'nav.apps a[data-app=ventas]{--ac:#3F6212;--af:#EAF6D5}nav.apps a[data-app=logistica]{--ac:#1D4E89;--af:#E4EEFA}nav.apps a[data-app=servicio]{--ac:#7A5200;--af:#FDF3CC}nav.apps a[data-app=contabilidad]{--ac:#26292D;--af:#E6E8EB}nav.apps a[data-app=gestion]{--ac:#4A2F7F;--af:#EFE9F8}' +
    'nav.apps.apps-ico a{gap:0!important;padding:8px!important}nav.apps.apps-ico a span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
  document.head.appendChild(est);

  function pintar(ok) {
    var navs = document.querySelectorAll('nav.apps');
    var lista = APPS.filter(function (a) {
      var k = a[0];
      if (actual === 'inicio') return k === 'usuarios' && ok.usuarios;   // en el inicio las apps ya est\u00e1n en las tarjetas
      if (k === 'apps') return true;
      if (k === actual && esRaiz) return false;
      return !!ok[k];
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
    mercaderista: 'Mercaderista', coordinador_b2b: 'Coordinador B2B', contable: 'Auxiliar contable', lider_produccion: 'Líder de producción', compras: 'Compras',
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
