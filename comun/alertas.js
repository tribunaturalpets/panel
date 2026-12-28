/* Alertas de Tribu: avisos inmediatos, aparte de la campana de solicitudes.
   Llegan en tiempo real (Supabase Realtime sobre la tabla alertas) a cualquier página de la app que la persona tenga abierta.
   Urgente: ventana roja con el número del pedido y alarma que suena 1 minuto o hasta tocar «Detener alarma».
   No urgente: aviso con un sonido leve, una vez.
   Dentro de la ventana de pestañas las muestra la ventana principal (no cada pestaña). */
(function () {
  if (window.__tribuAlertas) return; window.__tribuAlertas = true;
  /* una sola ventana muestra las alertas: si alguna página superior de la app ya las maneja (pestañas o contenedor), aquí no */
  try { var w = window; while (w !== w.parent) { w = w.parent; if (w.__tribuPestanas || w.__tribuAlertas) return; } } catch (e) {}
  if (!/^https?:$/.test(location.protocol)) return;
  var URL_SB = 'https://qmtbjeexervjkmjflfnl.supabase.co', KEY = 'sb_publishable_RZ7Kwq0zENkh5Sx2USeSaA_s_L5Bn1v', LS = 'sb-qmtbjeexervjkmjflfnl-auth-token';
  var TAB = Math.random().toString(36).slice(2), L = {}, ocultas = {}, cli = null, canal = null, uid = null, token = null, audio = null, tituloBase = null, parpadeo = 0;
  try { ocultas = JSON.parse(sessionStorage.getItem('tribu-alertas-ocultas') || '{}'); } catch (e) {}
  function ses() { try { var x = JSON.parse(localStorage.getItem(LS) || 'null'); return x && x.access_token ? x : null; } catch (e) { return null; } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rpc(fn, args) {
    var s = ses(); if (!s) return Promise.reject(new Error('Sin sesión'));
    return fetch(URL_SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { var j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && j.message) || 'Error'); return j; }); });
  }

  // ---------- Sonido ----------
  function ctx() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) {} return audio; }
  // El navegador solo deja sonar después de que la persona toca la página: al primer toque se activa el sonido
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { var mudo = !audio || audio.state === 'suspended'; ctx(); if (mudo) setTimeout(pintar, 400); }, { passive: true }); });
  function tono(f, t0, dur, vol, tipo) { var a = ctx(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = tipo || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
  function alarma() { [[1046, 0], [784, 0.25], [1046, 0.5], [784, 0.75]].forEach(function (n) { tono(n[0], n[1], 0.22, 0.45, 'square'); }); }
  function leve() { tono(880, 0, 0.3, 0.12); tono(1175, 0.18, 0.35, 0.1); }
  // Una sola pestaña del navegador suena a la vez
  function turno() { try { var l = JSON.parse(localStorage.getItem('tribu-alerta-sonido') || 'null'), ahora = Date.now();
    if (l && l.tab !== TAB && ahora - l.ts < 2500) return false; localStorage.setItem('tribu-alerta-sonido', JSON.stringify({ tab: TAB, ts: ahora })); return true; } catch (e) { return true; } }
  const sonando = function (a) { return a.urgente && a.estado === 'activa' && !a.detenida_en && a._hasta && Date.now() < a._hasta; };
  setInterval(function () {
    var hay = Object.keys(L).some(function (k) { return sonando(L[k]); });
    if (hay && turno()) { alarma(); try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} }
    if (hay) { if (tituloBase == null) tituloBase = document.title; document.title = (++parpadeo % 2 ? '(!) ALERTA · ' : '') + tituloBase; }
    else if (tituloBase != null) { document.title = tituloBase; tituloBase = null; }
    if (Object.keys(L).some(function (k) { var a = L[k]; return a.urgente && a._hasta && !a._fin && Date.now() >= a._hasta; })) { Object.keys(L).forEach(function (k) { if (L[k]._hasta && Date.now() >= L[k]._hasta) L[k]._fin = true; }); pintar(); }
  }, 1300);

  // ---------- Pantalla ----------
  var css = document.createElement('style');
  css.textContent = '#tAlertas{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483000;width:min(540px,94vw);display:flex;flex-direction:column;gap:10px;font-family:Inter,system-ui,sans-serif}' +
    '#tAlertas .ta{background:#fff;border:1px solid #D7DEE8;border-radius:16px;padding:14px 16px;box-shadow:0 12px 32px rgba(15,23,42,.22);color:#0F172A}' +
    '#tAlertas .ta.urg{border:3px solid #D92D20;background:#FFF5F4}#tAlertas .ta.urg.son{animation:taLat 1.3s infinite}' +
    '@keyframes taLat{0%,100%{box-shadow:0 12px 32px rgba(217,45,32,.25)}50%{box-shadow:0 0 0 8px rgba(217,45,32,.28)}}' +
    '#tAlertas .tk{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#64748B;margin:0 0 4px}#tAlertas .urg .tk{color:#B42318}' +
    '#tAlertas h3{margin:0;font-size:22px;line-height:1.2;font-weight:700}#tAlertas .urg h3{font-size:28px;color:#912018}' +
    '#tAlertas p{margin:6px 0 0;font-size:14px;color:#475569}#tAlertas .tb{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
    '#tAlertas button{font:inherit;font-size:14px;font-weight:600;border-radius:10px;padding:9px 14px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;cursor:pointer}' +
    '#tAlertas button.pri{background:#145EC1;border-color:#145EC1;color:#fff}#tAlertas button.stop{background:#D92D20;border-color:#D92D20;color:#fff}' +
    '#tAlertas .tsnd{margin-top:8px;font-size:13px;font-weight:600;color:#B42318}' +
    '#tAlertasB{position:fixed;right:16px;bottom:16px;z-index:2147483000;font:600 14px Inter,system-ui,sans-serif;border:0;border-radius:999px;padding:10px 16px;background:#D92D20;color:#fff;box-shadow:0 8px 24px rgba(15,23,42,.25);cursor:pointer}' +
    '#tAlertasB.leve{background:#145EC1}';
  document.head.appendChild(css);
  var box = document.createElement('div'); box.id = 'tAlertas'; box.setAttribute('role', 'alert');
  var btn = document.createElement('button'); btn.id = 'tAlertasB'; btn.type = 'button'; btn.hidden = true;
  function montar() { if (!box.isConnected && document.body) { document.body.appendChild(box); document.body.appendChild(btn); } }
  function guardarOcultas() { try { sessionStorage.setItem('tribu-alertas-ocultas', JSON.stringify(ocultas)); } catch (e) {} }
  function pintar() {
    montar(); if (!box.isConnected) return;
    var l = Object.keys(L).map(function (k) { return L[k]; }).filter(function (a) { return a.estado === 'activa'; })
      .sort(function (a, b) { return (b.urgente - a.urgente) || (Date.parse(b.creado_en) - Date.parse(a.creado_en)); });
    var vis = l.filter(function (a) { return !ocultas[a.id] || sonando(a); }), ocu = l.length - vis.length, mudo = audio && audio.state === 'suspended';
    box.innerHTML = vis.slice(0, 4).map(function (a) { var s = sonando(a), info = a.tipo !== 'pv_empaque';
      return '<div class="ta' + (a.urgente ? ' urg' : '') + (s ? ' son' : '') + '" data-id="' + a.id + '"><div class="tk">' + (a.urgente ? '&#9888; Alerta urgente' : 'Alerta') + '</div><h3>' + esc(a.titulo) + '</h3>' + (a.detalle ? '<p>' + esc(a.detalle) + '</p>' : '') +
        (s && (mudo || !audio) ? '<div class="tsnd">Toca aquí para escuchar la alarma</div>' : '') +
        '<div class="tb">' + (s ? '<button type="button" class="stop" data-a="parar">Detener alarma</button>' : '') +
        (a.enlace ? '<button type="button" class="pri" data-a="ir">' + (a.tipo === 'pv_empaque' ? 'Ir a empacar' : 'Ver') + '</button>' : '') +
        (info ? '<button type="button" data-a="cerrar">Cerrar</button>' : '<button type="button" data-a="ocultar">Ocultar</button>') + '</div></div>'; }).join('');
    btn.hidden = !ocu; btn.className = l.some(function (a) { return a.urgente && ocultas[a.id]; }) ? '' : 'leve'; btn.textContent = 'Alertas · ' + ocu;
    window.dispatchEvent(new CustomEvent('tribu-alertas', { detail: { activas: l.length } }));
  }
  box.addEventListener('click', function (ev) {
    ctx(); var b = ev.target.closest('[data-a]'), c = ev.target.closest('[data-id]'); if (!c) return; var a = L[c.dataset.id]; if (!a || !b) { pintar(); return; }
    if (b.dataset.a === 'parar') { a.detenida_en = new Date().toISOString(); pintar(); rpc('alerta_detener', { p_id: a.id }).catch(function () {}); }
    else if (b.dataset.a === 'ocultar') { a.detenida_en = a.detenida_en || new Date().toISOString(); ocultas[a.id] = 1; guardarOcultas(); pintar(); rpc('alerta_detener', { p_id: a.id }).catch(function () {}); }
    else if (b.dataset.a === 'cerrar') { delete L[a.id]; pintar(); rpc('alerta_cerrar', { p_id: a.id }).catch(function () {}); }
    else if (b.dataset.a === 'ir') { if (sonando(a)) { a.detenida_en = new Date().toISOString(); rpc('alerta_detener', { p_id: a.id }).catch(function () {}); } ocultas[a.id] = 1; guardarOcultas(); pintar(); abrir(a.enlace); }
  });
  btn.onclick = function () { ocultas = {}; guardarOcultas(); pintar(); };
  function abrir(u) {
    if (window.__tribuPestanas) { window.postMessage({ tribu: 'pestana', url: u }, location.origin); return; }
    var x = new URL(u, location.origin); if (x.pathname === location.pathname && x.hash) { location.hash = x.hash; window.dispatchEvent(new HashChangeEvent('hashchange')); } else location.href = x.href;
  }

  // ---------- Datos ----------
  function poner(a, nueva) {
    var ant = L[a.id];
    if (a.estado !== 'activa') { if (ant) { delete L[a.id]; pintar(); } return; }
    a._hasta = ant ? ant._hasta : (a.urgente ? (nueva ? Math.min(Date.now() + 60000, Date.parse(a.sonar_hasta) + 30000 || Infinity) : Date.parse(a.sonar_hasta) || 0) : 0);
    if (ant && ant.detenida_en && !a.detenida_en) a.detenida_en = ant.detenida_en;
    L[a.id] = a;
    if (nueva && !ant) { delete ocultas[a.id]; guardarOcultas(); if (!a.urgente && turno()) leve(); }
    pintar();
  }
  function cargar() { return rpc('alertas_mias').then(function (l) { var vistos = {}; (l || []).forEach(function (a) { vistos[a.id] = 1; poner(a, false); });
    Object.keys(L).forEach(function (k) { if (!vistos[k]) delete L[k]; }); pintar(); }).catch(function () {}); }
  function conectar() {
    var s = ses(); if (!s || !window.supabase) return;
    var id = s.user && s.user.id; token = s.access_token;
    if (cli && id === uid) { try { cli.realtime.setAuth(token); } catch (e) {} return; }
    uid = id; L = {}; pintar();
    if (!cli) cli = window.supabase.createClient(URL_SB, KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    try { cli.realtime.setAuth(token); } catch (e) {}
    if (canal) { try { cli.removeChannel(canal); } catch (e) {} }
    // Canal privado del usuario: la base envía cada cambio de sus alertas (broadcast); no revisa todos los cambios de la base.
    canal = cli.channel('alertas:' + uid, { config: { private: true } }).on('broadcast', { event: 'cambio' }, function (m) {
      var p = m && m.payload; if (!p) return;
      if (p.eventType === 'DELETE') { if (p.old) { delete L[p.old.id]; pintar(); } return; }
      if (!p.new) return;
      poner(p.new, p.eventType === 'INSERT');
      window.dispatchEvent(new CustomEvent('tribu-alerta', { detail: p.new }));
    }).subscribe(function (st) { if (st === 'SUBSCRIBED') cargar(); });
    if (canalApp) { try { cli.removeChannel(canalApp); } catch (e) {} }
    canalApp = cli.channel('app:actualizar', { config: { private: true } }).on('broadcast', { event: 'forzar' }, function (m) { nuevaVersion(m && m.payload, true); }).subscribe();
  }
  // ---------- Forzar actualización ----------
  // Quien administra usuarios puede ordenar (Usuarios → «Forzar actualización») que todas las páginas abiertas se recarguen,
  // para que les lleguen los arreglos. Cada ventana se recarga sola cuando no se está usando: pestaña oculta o 2 min sin tocarla,
  // y nunca con una ventana de formulario abierta o escribiendo en un campo (para no perder lo que no se ha guardado).
  var canalApp = null, VBASE = null, VPEND = false, ULT_ACT = Date.now(), ULT_VER = 0, avisoAct = null;
  var EVS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  function actividad() { ULT_ACT = Date.now(); }
  EVS.forEach(function (ev) { window.addEventListener(ev, actividad, { passive: true, capture: true }); });
  function enganchar(w) { try { for (var i = 0; i < w.frames.length; i++) { var f = w.frames[i];
    try { if (!f.__tribuAct) { f.__tribuAct = true; EVS.forEach(function (ev) { f.addEventListener(ev, actividad, { passive: true, capture: true }); }); } enganchar(f); } catch (e) {} } } catch (e) {} }
  function ocupado(w) { try { var d = w.document; if (d.querySelector('dialog[open]')) return true;
      var a = d.activeElement; if (a && (a.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/^(button|submit|reset|checkbox|radio|range|file|color)$/i.test(a.type || '')))) return true;
      for (var i = 0; i < w.frames.length; i++) if (ocupado(w.frames[i])) return true; } catch (e) {} return false; }
  function recargar() { try { location.reload(); } catch (e) {} }
  function revisarRecarga() { if (!VPEND) return; enganchar(window); if (ocupado(window)) return; if (document.hidden || Date.now() - ULT_ACT > 2 * 60 * 1000) recargar(); }
  function avisarAct() {
    if (avisoAct || !document.body) return;
    avisoAct = document.createElement('div'); avisoAct.setAttribute('role', 'status');
    avisoAct.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483600;display:flex;gap:12px;align-items:center;flex-wrap:wrap;max-width:min(560px,calc(100vw - 24px));padding:12px 16px;border-radius:14px;background:#1D2939;color:#fff;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.28)';
    avisoAct.innerHTML = '<span style="flex:1;min-width:220px"><b style="display:block;font-size:15px">Hay una actualización de la app</b>Se aplicará sola en cuanto dejes de usarla un momento. Si prefieres, guarda lo que estés haciendo y actualiza ya.</span>' +
      '<button type="button" style="font:600 14px system-ui,sans-serif;border-radius:10px;padding:8px 14px;cursor:pointer;border:0;background:#fff;color:#1D2939">Actualizar ahora</button>';
    avisoAct.querySelector('button').onclick = recargar; document.body.appendChild(avisoAct);
  }
  function nuevaVersion(v, delCanal) {
    var en = v && v.en; if (!en) { if (VBASE === null && !delCanal) VBASE = ''; return; }
    if (VBASE === null && !delCanal) { VBASE = en; return; }
    if (en !== VBASE && !VPEND) { VPEND = true; avisarAct(); revisarRecarga(); }
  }
  function verVersion(forzar) { if (!ses() || (!forzar && Date.now() - ULT_VER < 60000)) return; ULT_VER = Date.now(); rpc('app_version').then(function (v) { nuevaVersion(v || {}, false); }).catch(function () {}); }
  setInterval(revisarRecarga, 5000);
  setInterval(function () { verVersion(true); }, 15 * 60 * 1000);   // respaldo por si se cortó el tiempo real

  function revisar() { var s = ses(); if (!s) { if (uid) { uid = null; L = {}; pintar(); } return; }
    if (!window.supabase) return cargar(); if (!cli || (s.user && s.user.id) !== uid || s.access_token !== token) conectar(); }
  function iniciar() {
    if (!window.supabase) { var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; sc.onload = function () { revisar(); }; document.head.appendChild(sc); }
    revisar(); cargar(); verVersion(true);
    setInterval(revisar, 15000);                     // sesión nueva o token renovado
    setInterval(function () { if (ses()) cargar(); }, 45000);   // respaldo por si se corta la conexión en tiempo real
    document.addEventListener('visibilitychange', function () { if (!document.hidden && ses()) { revisar(); cargar(); verVersion(); } revisarRecarga(); });
  }
  window.TribuAlertas = { recargar: cargar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
