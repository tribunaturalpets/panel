/* Logística (prueba): la nueva organización propuesta — Hoy, 4 pasos (Validar, Preparar, Despachar, Seguimiento),
   Bodega, Informes y Configuración en un solo menú. Usa las mismas pantallas y datos de Logística; solo cambia cómo se llega a ellas.
   Solo la ve Sebastián (cualquier otro usuario vuelve a Logística). La página normal (index.html) sigue igual. */
(function () {
  const SEB = 'aa7868ea-6337-4eb3-8996-4ced5526f05d';
  const esSeb = () => S.perfil && S.perfil.id === SEB;
  const fuera = () => { location.replace('./' + location.hash); };
  document.title = 'Tribu · Logística (prueba)';
  Object.assign(NOMBRE_TAB, { 'v-val':'Pedidos del día', 'v-inc':'Inconsistencias', 'v-env':'Valor del envío', 'v-dir':'Direcciones', pedidos:'Pedidos', 'v-emp':'Lista de empaque',
    'e-pedidos':'Domicilios', 'e-mapa':'Mapa por zonas', 'e-nac':'Transportadora', 'e-guias':'Generar guías', 'e-guiasn':'Registrar y avisar', 'e-dist':'Distribuidores', 'e-terc':'Tercerizados',
    'nv-tickets':'Novedades', 'nv-reportar':'Reportar producto no conforme', 'r-docs':'Recepción de producto', 'i-conteos':'Inventario',
    'v-hist':'Historial de validación', historial:'Historial de preparación', 'e-rod':'Rodamiento', productos:'Productos', insumos:'Insumos de empaque',
    'e-rutas':'Rutas', 'e-doms':'Domiciliarios', 'e-matriz':'Matriz de transporte', 'v-conf':'Configuración de validación' });
  const CANALES = [['manana', 'Domicilios mañana', 'pin'], ['tarde', 'Domicilios tarde', 'pin'], ['nacional', 'Envíos nacionales', 'camion'], ['b2b', 'B2B', 'lista']];
  // Secciones del menú: [clave, título, [[pestaña o acción, subtítulo opcional], …]]
  const SECC = [
    ['validar', '1 · Validar', [['v-val'], ['v-inc'], ['v-env'], ['v-dir']]],
    ['preparar', '2 · Preparar', [['pedidos'], ['v-emp']]],
    ['despachar', '3 · Despachar', [['e-pedidos', 'Domicilios'], ['e-mapa'], ['e-nac', 'Envíos nacionales'], ['e-guias'], ['e-guiasn'], ['e-dist', 'B2B'], ['e-terc']]],
    ['seguimiento', '4 · Seguimiento', [['x-noent'], ['nv-tickets'], ['nv-reportar'], ['x-rastreo']]],
    ['bodega', 'Bodega', [['r-docs'], ['i-conteos']]],
    ['informes', 'Informes', [['v-hist'], ['historial'], ['e-rod']]],
    ['config', 'Configuración', [['productos'], ['insumos'], ['e-rutas'], ['e-doms'], ['e-matriz'], ['v-conf']]] ];
  const EXTRA = { 'x-noent':['No entregados', 'alerta'], 'x-rastreo':['Rastreo de envíos', 'camion'] };
  const seccDe = t => (SECC.find(s => s[2].some(i => i[0] === t)) || [])[0];
  const disponibles = () => new Set(modulosDe().flatMap(m => tabsDe(m)));
  let actual = 'hoy';
  const css = document.createElement('style');
  css.textContent = `.p2paso{display:inline-flex;align-items:center;gap:6px;margin-left:10px;font-size:12px;font-weight:600;color:var(--gris)}.p2paso b{background:var(--azulf);color:var(--azul);border-radius:999px;padding:2px 9px}
  .p2seg{display:flex;gap:4px;margin:2px 8px 6px}.p2seg button{flex:1;padding:6px 8px;font-size:12.5px;border-radius:8px;border:1px solid var(--borde);background:#fff;color:var(--gris);font-weight:600}.p2seg button.act{background:var(--azul);color:#fff;border-color:var(--azul)}
  body.lat #nav button[data-p2]{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:10px;background:none;color:var(--texto);font-size:14.5px;font-weight:500}
  body.lat #nav button[data-p2] .ico{width:18px;height:18px;color:var(--gris)}body.lat #nav button[data-p2]:hover,body.lat #nav button[data-p2].act{background:var(--azulf);color:var(--azul)}body.lat #nav button[data-p2].act{font-weight:600;box-shadow:inset 3px 0 0 var(--azul)}
  body.lat #nav .ssub{font-size:11.5px;color:var(--gris);padding:6px 12px 2px 14px;font-weight:600}
  .p2prueba{display:inline-block;margin-left:8px;font-size:11px;font-weight:700;letter-spacing:.04em;background:#FFF1C2;color:#7A5300;border-radius:999px;padding:2px 8px;vertical-align:2px}
  .p2hoy{max-width:1180px}.p2hoy h2{margin:0 0 4px}.p2al{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 18px}.p2al button{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:7px 14px;font-weight:600;font-size:13.5px;border:1px solid #F3C2C2;background:#FDECEC;color:#A11D1D}
  .p2al button.amb{border-color:#F1D29A;background:#FFF6E6;color:#7A5410}.p2al .ok{color:var(--ok);font-weight:600;font-size:14px}
  .p2tab{width:100%;border-collapse:separate;border-spacing:8px;table-layout:fixed}.p2tab th:first-child{width:170px}.p2tab th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--gris);text-align:left;padding:0 6px;font-weight:600}
  .p2tab td.can{font-weight:700;color:var(--azul);white-space:nowrap;padding-right:6px}.p2tab td.can .ico{width:18px;height:18px;vertical-align:-3px;margin-right:6px}
  .p2c{width:100%;text-align:left;align-items:flex-start;background:#fff;border:1px solid var(--borde);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px;box-shadow:0 1px 2px rgba(16,24,40,.05);cursor:pointer;min-height:86px}
  .p2c:hover{border-color:var(--azul);box-shadow:0 4px 14px rgba(16,24,40,.1)}.p2c b{font-size:20px;color:var(--texto);font-variant-numeric:tabular-nums}.p2c small{color:var(--gris);font-size:12.5px;line-height:1.3}
  .p2c .bar{height:6px;border-radius:9px;background:#EEF0EA;overflow:hidden}.p2c .bar i{display:block;height:100%;background:var(--azul)}.p2c.ok .bar i{background:var(--ok)}.p2c.mal{border-color:#F3C2C2;background:#FFF8F8}.p2c.vac{opacity:.55;cursor:default}
  .p2c .tg{font-size:11.5px;font-weight:700;color:#A11D1D}.p2c.ok b{color:var(--ok)}
  @media (max-width:820px){.p2tab,.p2tab tbody,.p2tab tr,.p2tab td{display:block;width:100%}.p2tab tr:first-child{display:none}.p2tab tr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}.p2tab td.can{grid-column:1/-1;padding:4px 2px 0}}`;
  document.head.appendChild(css);

  function pintarMenu() {
    const d = disponibles(), vp = V.parte || 'dom';
    const it = ([t, sub]) => {
      if (EXTRA[t]) { if (t === 'x-noent' && !d.has('e-pedidos')) return ''; return (sub ? `<span class="ssub">${sub}</span>` : '') + `<button type="button" data-p2="${t}" class="${actual === t ? 'act' : ''}">${ico(EXTRA[t][1])} ${EXTRA[t][0]}</button>`; }
      if (!d.has(t)) return '';
      const act = actual === t, val = TABS_PARTE_VAL.includes(t);
      return (sub ? `<span class="ssub">${sub}</span>` : '') + `<button data-tab="${t}" ${val ? `data-vp="${vp}"` : ''} class="${act ? 'act' : ''}" ${act ? 'aria-current="page"' : ''}>${ico(ICO_TAB[t] || 'lista')} ${NOMBRE_TAB[t]}</button>`;
    };
    $('#nav').innerHTML = '<div class="lat-in">' + `<button type="button" data-p2="hoy" class="${actual === 'hoy' ? 'act' : ''}">${ico('casa')} Hoy</button>`
      + SECC.map(([k, l, items]) => { const h = items.map(it).join(''); if (!h) return '';
        const seg = k === 'validar' ? `<div class="p2seg" role="group" aria-label="Canal a validar">${[['dom', 'Domicilios'], ['env', 'Envíos']].map(([p, n]) => `<button type="button" data-p2vp="${p}" class="${vp === p ? 'act' : ''}" aria-pressed="${vp === p}">${n}</button>`).join('')}</div>` : '';
        return `<span class="stit">${l}</span>${seg}${h}`; }).join('')
      + `<span class="stit">Logística actual</span><button type="button" data-p2="volver">${ico('flecha')} Volver a la versión actual</button></div>`;
    document.body.classList.add('lat'); document.body.classList.remove('en-inicio');
    const s = SECC.find(x => x[0] === seccDe(actual));
    $('#hTitulo').innerHTML = `Logística <span class="p2prueba">PRUEBA</span>${s ? `<span class="p2paso"><b>${esc(s[1])}</b></span>` : ''}`;
    if (S.modulo === 'validacion') alertasVal();
  }

  const irOrig = ir;
  ir = function (tab) { if (!esSeb()) return fuera(); irOrig(tab); actual = tab; pintarMenu(); };
  verInicio = function () { if (!esSeb()) return fuera(); actual = 'hoy'; S.modulo = 'inicio'; S.tab = ''; pintarMenu(); verHoy(); };

  $('#nav').addEventListener('click', ev => {
    const v = ev.target.closest('[data-p2vp]'); if (v) { ev.stopPropagation(); cambiarParteVal(v.dataset.p2vp); return ir(TABS_PARTE_VAL.includes(S.tab) ? S.tab : 'v-val'); }
    const b = ev.target.closest('[data-p2]'); if (!b) return; ev.stopPropagation(); const a = b.dataset.p2;
    if (a === 'hoy') verInicio(); else if (a === 'volver') location.href = './'; else if (a === 'x-rastreo') location.href = '../servicio/';
    else if (a === 'x-noent') verNoEnt();
  }, true);
  function verNoEnt() { E.verAtrasados = false; E.fecha = S.hoy; E.grupo = ''; E.grupoElegido = true; E.filtro = 'no_entregado'; E.vista = ''; E.abierto = null; ir('e-pedidos'); actual = 'x-noent'; pintarMenu(); }

  /* ---------- Hoy: cada canal con sus 4 pasos y las alertas del día ---------- */
  const H = { d:null };
  const canalEnt = x => x.grupo_val === 'distribuidores' || x.modo === 'tercerizado' ? 'b2b' : (x.modo === 'envio' || (!x.modo && !esLocal(x.ciudad))) ? 'nacional' : x.grupo_val === 'tarde' ? 'tarde' : 'manana';
  const canalGr = g => g === 'distribuidores' ? 'b2b' : ['manana', 'tarde', 'nacional'].includes(g) ? g : 'manana';
  const tplGuiaOk = t => /coordinadora|interrapid/i.test(norm(t || ''));
  async function verHoy() {
    $('#vista').innerHTML = '<p class="nota">Cargando…</p>';
    try {
      if (!S.hoy) S.hoy = await rpc('hoy');
      const d = S.hoy, ok = r => (r && !r.error ? r.data : null);
      const [val, prep, ent, gui, res, alp] = await Promise.all([
        sb.from('val_pedidos').select('grupo,estado,aprobado,enviado,dir_ok').eq('fecha', d).then(ok, () => null),
        rpc('obtener_pedidos', { p_fecha:d }).catch(() => null),
        sb.from('ent_pedidos').select('id,estado,ciudad,modo,plataforma,ruta_id,grupo_val,transportadora').eq('fecha', d).limit(3000).then(ok, () => null),
        sb.from('ent_guias').select('pedido_id,aviso_estado,transportadora').eq('fecha', d).then(ok, () => null),
        rpc('resumen_inicio').catch(() => null), rpc('prep_alertas_pendientes').catch(() => null)]);
      H.d = { val:val || [], prep:(prep && prep.pedidos) || [], ent:ent || [], gui:gui || [], res:res || {}, alp:Array.isArray(alp) ? alp : [] };
    } catch (e) { $('#vista').innerHTML = `<div class="caja"><div class="vacio">${ico('alerta')}<span>No se pudo cargar el resumen del día: ${esc(traducir(e))}</span></div></div>`; return; }
    pintarHoy();
  }
  function pintarHoy() {
    if (actual !== 'hoy' || !H.d) return;
    const D = H.d, n = x => Number(x) || 0, c = {};
    CANALES.forEach(([k]) => c[k] = { va:0, vok:0, vinc:0, vdir:0, pn:0, pe:0, pf:0, en:0, ent:0, ruta:0, sin:0, noe:0, trans:0, guia:0, avis:0, porav:0, asig:0 });
    D.val.filter(x => !['eliminado', 'ignorado'].includes(x.estado)).forEach(x => { const o = c[canalGr(x.grupo)]; o.va++; if (x.estado === 'ok' || x.aprobado) o.vok++; else o.vinc++; if (!x.enviado && !x.dir_ok) o.vdir++; });
    D.prep.forEach(p => { const o = c[canalGr(p.grupo)], k = p.calculo || {}; o.pn++; if (Number(k.n_pesajes) > 0) { o.pe++; if (k.estado === 'fuera') o.pf++; } });
    const gp = new Map(); D.gui.forEach(g => { const l = gp.get(g.pedido_id) || []; l.push(g); gp.set(g.pedido_id, l); });
    D.ent.forEach(x => { const o = c[canalEnt(x)]; o.en++; if (x.estado === 'entregado') o.ent++; else if (x.estado === 'no_entregado') o.noe++; else if (x.ruta_id) o.ruta++; else o.sin++;
      if (x.plataforma || x.modo) o.asig++; if (x.plataforma) o.trans++; const gs = gp.get(x.id) || []; if (gs.length) o.guia++;
      if (gs.some(g => g.aviso_estado === 'enviado')) o.avis++; else if (gs.some(g => tplGuiaOk(g.transportadora || x.transportadora))) o.porav++; });
    const r = D.res || {}, e = r.entregas || {}, tot = k => Object.values(c).reduce((a, o) => a + o[k], 0);
    const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
    const cel = (acc, num, txt, prog, est, tag) => `<button type="button" class="p2c ${est || ''}" ${acc ? `data-h="${acc}"` : 'disabled'}><b>${num}</b><small>${txt}</small>${prog != null ? `<span class="bar"><i style="width:${prog}%"></i></span>` : ''}${tag ? `<span class="tg">${tag}</span>` : ''}</button>`;
    const filas = CANALES.map(([k, l, i]) => { const o = c[k], dom = k === 'manana' || k === 'tarde', nac = k === 'nacional';
      const v = k === 'b2b' ? cel('val-b2b', '—', 'Se valida en Ventas → B2B', null, 'vac')
        : cel(o.va ? 'val-' + k : '', o.va ? `${o.vok} de ${o.va}` : '0', o.va ? 'validados' : 'Sin pedidos para validar', o.va ? pct(o.vok, o.va) : null, !o.va ? 'vac' : o.vinc || o.vdir ? 'mal' : 'ok',
          [o.vinc ? `${o.vinc} con inconsistencias` : '', o.vdir ? `${o.vdir} direcciones` : ''].filter(Boolean).join(' · '));
      const p = cel(o.pn ? 'prep-' + k : '', o.pn ? `${o.pe} de ${o.pn}` : '0', o.pn ? 'empacados' : 'Sin pedidos en preparación', o.pn ? pct(o.pe, o.pn) : null, !o.pn ? 'vac' : o.pf ? 'mal' : o.pe === o.pn ? 'ok' : '', o.pf ? `${o.pf} fuera de tolerancia` : '');
      const ds = dom ? cel(o.en ? 'desp-' + k : '', o.en ? `${o.ruta + o.ent + o.noe} de ${o.en}` : '0', o.en ? 'en ruta o entregados' : 'Sin domicilios', o.en ? pct(o.ruta + o.ent + o.noe, o.en) : null, !o.en ? 'vac' : o.sin ? '' : 'ok', o.sin ? `${o.sin} sin ruta` : '')
        : nac ? cel(o.en ? 'desp-nacional' : '', o.en ? `${o.guia} de ${o.en}` : '0', o.en ? 'con guía' : 'Sin envíos', o.en ? pct(o.guia, o.en) : null, !o.en ? 'vac' : o.en - o.trans ? 'mal' : o.guia === o.en ? 'ok' : '', o.en - o.trans ? `${o.en - o.trans} sin transportadora` : '')
        : cel(o.en ? 'desp-b2b' : '', o.en ? `${o.asig} de ${o.en}` : '0', o.en ? 'con despacho asignado' : 'Sin pedidos B2B', o.en ? pct(o.asig, o.en) : null, !o.en ? 'vac' : o.asig === o.en ? 'ok' : '');
      const sg = dom ? cel(o.en ? 'seg-' + k : '', o.en ? `${o.ent} de ${o.en}` : '0', o.en ? 'entregados' : 'Sin domicilios', o.en ? pct(o.ent, o.en) : null, !o.en ? 'vac' : o.noe ? 'mal' : o.ent === o.en ? 'ok' : '', o.noe ? `${o.noe} no entregado${o.noe === 1 ? '' : 's'}` : '')
        : nac ? cel(o.guia ? 'seg-nacional' : '', o.guia ? `${o.avis} de ${o.guia}` : '0', o.guia ? 'guías avisadas al cliente' : 'Sin guías todavía', o.guia ? pct(o.avis, o.guia) : null, !o.guia ? 'vac' : o.porav ? 'mal' : 'ok', o.porav ? `${o.porav} por avisar` : '')
        : cel(o.en ? 'seg-b2b' : '', o.en ? `${o.ent} de ${o.en}` : '0', o.en ? 'entregados' : 'Sin pedidos B2B', o.en ? pct(o.ent, o.en) : null, !o.en ? 'vac' : o.ent === o.en ? 'ok' : '');
      return `<tr><td class="can">${ico(i)}${l}</td><td>${v}</td><td>${p}</td><td>${ds}</td><td>${sg}</td></tr>`; }).join('');
    const pl = (k, a, b) => k === 1 ? a : b;
    const al = [[tot('vinc'), pl(tot('vinc'), 'pedido con inconsistencias en Validación', 'pedidos con inconsistencias en Validación'), 'al-inc'], [tot('vdir'), pl(tot('vdir'), 'dirección por confirmar', 'direcciones por confirmar'), 'al-dir'],
      [D.alp.length, pl(D.alp.length, 'cambio por retirar en Preparación', 'cambios por retirar en Preparación'), 'al-prep'], [n(e.no_entregados), pl(n(e.no_entregados), 'no entregado sin reprogramar', 'no entregados sin reprogramar'), 'al-noe'],
      [c.nacional.en - c.nacional.trans, pl(c.nacional.en - c.nacional.trans, 'envío sin transportadora', 'envíos sin transportadora'), 'al-trans'], [c.nacional.porav, pl(c.nacional.porav, 'guía por avisar al cliente', 'guías por avisar al cliente'), 'al-avis'],
      [n(r.novedades), pl(n(r.novedades), 'novedad abierta', 'novedades abiertas'), 'al-nov', 'amb'], [n(r.recepcion), pl(n(r.recepcion), 'recepción de producto abierta', 'recepciones de producto abiertas'), 'al-rec', 'amb']].filter(x => x[0] > 0);
    const hoyTxt = new Date().toLocaleDateString('es-CO', { weekday:'long', day:'numeric', month:'long', timeZone:'America/Bogota' });
    $('#vista').innerHTML = `<div class="p2hoy"><h2>Hoy · ${esc(hoyTxt)}</h2><p class="nota" style="margin:0">Cada fila es un canal y cada casilla un paso. Toca una casilla para ir a ese paso, ya filtrado por el canal.</p>
      <div class="p2al">${al.length ? al.map(([k, t, a, cl]) => `<button type="button" class="${cl || ''}" data-h="${a}">${ico('alerta')} ${k} ${t}</button>`).join('') : `<span class="ok">${ico('ok')} Sin pendientes urgentes</span>`}</div>
      <div class="caja" style="padding:8px"><table class="p2tab"><tr><th>Canal</th><th>1 · Validar</th><th>2 · Preparar</th><th>3 · Despachar</th><th>4 · Seguimiento</th></tr>${filas}</table></div></div>`;
  }
  $('#vista').addEventListener('click', ev => {
    const b = ev.target.closest('[data-h]'); if (!b || actual !== 'hoy') return; ev.stopPropagation();
    const [paso, k] = b.dataset.h.split('-');
    const val = g => { cambiarParteVal(g === 'nacional' ? 'env' : 'dom'); V.grupo = g; V.grupoElegido = true; ir('v-val'); };
    const prep = g => { S.grupoP = g === 'b2b' ? 'distribuidores' : g; S.grupoElegido = true; ir('pedidos'); };
    const dom = g => { E.verAtrasados = false; E.grupo = g; E.grupoElegido = true; E.filtro = ''; ir('e-pedidos'); };
    if (paso === 'val') { if (k === 'b2b') location.href = '../ventas/b2b/'; else val(k); }
    else if (paso === 'prep') prep(k);
    else if (paso === 'desp') { if (k === 'nacional') ir('e-guias'); else if (k === 'b2b') ir('e-dist'); else dom(k); }
    else if (paso === 'seg') { if (k === 'nacional') ir('e-guiasn'); else if (k === 'b2b') ir('e-dist'); else dom(k); }
    else if (paso === 'al') ({ inc:() => { cambiarParteVal(c0('vinc')); ir('v-inc'); }, dir:() => { cambiarParteVal(c0('vdir')); ir('v-dir'); }, prep:() => ir('pedidos'), noe:verNoEnt,
      trans:() => ir('e-nac'), avis:() => ir('e-guiasn'), nov:() => ir('nv-tickets'), rec:() => ir('r-docs') })[k]();
  }, true);
  const c0 = campo => { const D = H.d; if (!D) return 'dom'; const nac = D.val.filter(x => x.grupo === 'nacional' && !['eliminado', 'ignorado'].includes(x.estado));
    const n = campo === 'vinc' ? nac.filter(x => !(x.estado === 'ok' || x.aprobado)).length : nac.filter(x => !x.enviado && !x.dir_ok).length;
    const t = D.val.filter(x => x.grupo !== 'nacional' && !['eliminado', 'ignorado'].includes(x.estado));
    const m = campo === 'vinc' ? t.filter(x => !(x.estado === 'ok' || x.aprobado)).length : t.filter(x => !x.enviado && !x.dir_ok).length;
    return m ? 'dom' : n ? 'env' : 'dom'; };
  // Si la página ya alcanzó a pintarse con el menú anterior (la sesión responde antes de cargar este archivo), se pinta de nuevo
  if (S.perfil) { if (!esSeb()) fuera(); else if (S.modulo === 'inicio' || !S.tab) verInicio(); else ir(S.tab); }
})();
