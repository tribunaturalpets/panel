/* Menú de Logística: se elige el proceso (Local, Envíos o B2B) y el menú muestra solo sus pasos: Validar, Preparar, Despachar y
   Seguimiento, cada página con su contador de pendientes. Hoy resume los tres procesos. Producto no conforme, Bodega, Informes y
   Configuración son comunes y van en General. Usa las pantallas de index.html; solo cambia cómo se llega a ellas.
   No aplica cuando la página se abre como B2B (?app=b2b) ni como Contabilidad (?app=contabilidad). */
(function () {
  if (MODO_APP) return;
  const SVG = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    dom: SVG('<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h6l-3-7H8M14.5 17l2-7h3M11.5 10l1.5-3h3"/>'),
    env: SVG('<path d="M1 6h13v11H1zM14 9h4l3 3v5h-7"/><circle cx="5.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>'),
    b2b: SVG('<path d="M3 10l1.5-5h15L21 10M4 10v10h16V10M3 10h18M9 20v-6h6v6"/>'),
    pv: SVG('<path d="M4 10v10h16V10"/><path d="M2 10l2-6h16l2 6"/><path d="M2 10c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M10 20v-4h4v4"/>'),
    hoy: SVG('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    bodega: SVG('<path d="M3 9l9-5 9 5v11H3z"/><path d="M8 20v-7h8v7"/>'), informes: SVG('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    config: SVG('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
    desempeno: SVG('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
    pnc: SVG('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M12 8v5M12 16.5h.01"/>'),
    volver: SVG('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'), mas: SVG('<path d="M9 6l6 6-6 6"/>'),
    ok: SVG('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>'), mal: SVG('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'),
    pend: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), vac: SVG('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>') };
  // Cada proceso con sus grupos (los mismos de Validación, Preparación y Despachos) y sus pasos
  const PROC = {
    dom: { n:'Local', g:['manana', 'tarde'], pasos:[
      ['Validar', [['v-val', 'Pedidos del día'], ['v-inc', 'Inconsistencias'], ['v-env', 'Valor del envío'], ['v-dir', 'Direcciones']]],
      ['Preparar', [['v-emp', 'Lista de empaque'], ['pedidos', 'Pedidos']]],
      ['Despachar', [['e-mias', 'Mis entregas'], ['e-pedidos', 'Rutas y entregas'], ['e-mapa', 'Mapa por zonas']]],
      ['Seguimiento', [['x-noent', 'No entregados']]]] },
    env: { n:'Envíos', g:['nacional'], pasos:[
      ['Validar', [['v-val', 'Pedidos del día'], ['v-inc', 'Inconsistencias'], ['v-env', 'Valor del envío'], ['v-dir', 'Direcciones']]],
      ['Preparar', [['v-emp', 'Lista de empaque'], ['pedidos', 'Pedidos']]],
      ['Despachar', [['e-nac', 'Asignar transportadora'], ['e-guias', 'Generar guías'], ['e-guiasn', 'Registrar guías y avisar']]],
      ['Seguimiento', [['x-rastreo', 'Seguimiento de envíos ↗']]]] },
    b2b: { n:'B2B', g:['distribuidores'], pasos:[
      ['Validar', [['di-pedidos', 'Pedidos de distribuidores'], ['di-val', 'Validación con Onyx'], ['di-inc', 'Inconsistencias']]],
      ['Preparar', [['v-emp', 'Lista de empaque'], ['pedidos', 'Pedidos']]],
      ['Despachar', [['e-dist', 'Distribuidores'], ['e-terc', 'Tercerizados']]],
      ['Seguimiento', []]] },   // B2B: el seguimiento se ve en Despachar
    pv: { n:'PV', t:'Punto de venta', g:[], pasos:[['Empacar', [['pv-emp', 'Pedidos para punto de venta']]]] } };   // lo pide Ventas desde el recaudo de punto de venta
  const COMUNES = [['bodega', 'Bodega', [['r-docs', 'Recepción de producto'], ['i-conteos', 'Inventario'], ['i-bodega', 'Capacidad de bodega']]],
    ['informes', 'Informes', [['v-hist', 'Historial de validación'], ['historial', 'Historial de preparación'], ['e-rod', 'Rodamiento']]],
    ['config', 'Configuración', [['x-capacidad', 'Capacidad de entrega ↗'], ['productos', 'Productos'], ['insumos', 'Insumos de empaque'], ['e-rutas', 'Rutas'], ['e-doms', 'Domiciliarios'], ['e-medios', 'Medios de pago'], ['e-matriz', 'Matriz de transporte'], ['v-conf', 'Validación'], ['pv-conf', 'Alertas de punto de venta']]],
    ['desempeno', 'Desempeño', [['l-ind', 'Indicadores'], ['l-eval', 'Evaluación de desempeño']]]];   // solo el líder de Logística y la Coordinación de procesos
  // Páginas sueltas de General (sin grupo): Producto no conforme crea un ticket que recibe Servicio al cliente
  const SUELTOS = [['nv-reportar', 'Producto no conforme', 'pnc']];
  const EXTRA = { 'x-noent':'e-pedidos', 'x-rastreo':null };
  // Enlaces a otras páginas (no son pantallas de este menú). Capacidad de entrega: cupo de domicilios y envíos por día
  const esLink = t => t === 'x-rastreo' || t === 'x-capacidad';
  const veCapacidad = () => puede('logistica.capacidad') || puede('pesos.consultar_todo') || puede('entregas.gestionar');
  const GR_ACC = ['v-grupo', 'v-emp-grupo', 'prep-grupo', 'e-grupo'];   // pestañas de grupo dentro de las pantallas
  let proc = localStorage.getItem('log2-proc') || 'dom'; if (!PROC[proc]) proc = 'dom';
  let actual = 'hoy', abiertos = new Set(), expandido = false;   // en el celular el menú muestra solo el paso actual hasta que se despliega
  const disponibles = () => new Set(modulosDe().flatMap(m => tabsDe(m)));
  const hay = t => t === 'x-capacidad' ? veCapacidad() : t.startsWith('di-') ? tabsDe('distribuidores').includes(t) : EXTRA.hasOwnProperty(t) ? (EXTRA[t] ? disponibles().has(EXTRA[t]) : true) : disponibles().has(t);
  const tieneProc = k => PROC[k].pasos.some(p => p[1].some(([t]) => !esLink(t) && hay(t)));
  const procDe = t => Object.keys(PROC).find(k => PROC[k].pasos.some(p => p[1].some(x => x[0] === t)));
  // Hoy y los contadores son para quien ve el flujo (validación, preparación o despachos); quien solo reparte o cuenta entra directo a lo suyo
  const veHoy = () => ['v-val', 'pedidos', 'e-pedidos', 'e-nac', 'e-dist'].some(t => disponibles().has(t));
  const pasoDe = t => { const i = PROC[proc].pasos.findIndex(p => p[1].some(x => x[0] === t)); return i < 0 ? null : i; };
  const comunDe = t => SUELTOS.some(x => x[0] === t) ? 'suelto' : (COMUNES.find(c => c[2].some(x => x[0] === t)) || [])[0];

  const css = document.createElement('style');
  css.textContent = `
  body.lat #nav.p2nav{padding:14px 12px 24px;display:flex;flex-direction:column;gap:10px}
  @media (min-width:821px){body.lat #app:not([hidden]){grid-template-columns:272px minmax(0,1fr)}}
  .p2nav button{font:inherit;cursor:pointer;margin:0}
  .p2nav [hidden]{display:none!important}
  .p2nav .ico{flex:none}
  .p2nav .p2hoy{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px;border:1px solid var(--borde);border-radius:10px;background:#fff;font-size:16.5px;font-weight:600;color:var(--texto)}
  .p2nav .p2hoy .ico{width:21px;height:21px;color:var(--azul)}.p2nav .p2hoy:hover{border-color:var(--azul)}.p2nav .p2hoy.act{background:var(--azul);border-color:var(--azul);color:#fff}.p2nav .p2hoy.act .ico{color:#fff}
  .p2nav .p2lbl{display:block;margin:4px 4px -2px;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--gris)}
  .p2proc{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
  .p2proc button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:100%;min-width:0;height:68px;padding:6px 4px;border:1px solid var(--borde);border-radius:10px;background:#fff;font-size:13.5px;font-weight:600;color:var(--gris);line-height:1.15;text-align:center}
  .p2proc button .ico{width:23px;height:23px}.p2proc button:hover{border-color:var(--azul);color:var(--azul)}
  .p2proc button.act{border-color:var(--azul);background:var(--azul);color:#fff;box-shadow:0 4px 12px rgba(20,94,193,.22)}
  .p2pasos{display:flex;flex-direction:column;gap:10px}
  .p2paso{display:flex;flex-direction:column;gap:5px;padding:8px;border-radius:12px;background:#F1F3EE}
  .p2paso.act{background:var(--azulf)}
  .p2paso>.ph{display:flex;align-items:center;gap:8px;padding:2px 4px 3px;font-size:14.5px;font-weight:700;color:var(--texto)}
  .p2paso .n{width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:12.5px;font-weight:700;background:#fff;border:1px solid var(--borde);color:var(--gris)}
  .p2paso.act .n{background:var(--azul);border-color:var(--azul);color:#fff}
  .p2nav .p2it{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:9px 12px;border:1px solid var(--borde);border-radius:8px;background:#fff;font-size:15px;color:var(--texto);line-height:1.25}
  .p2nav .p2it:hover{border-color:var(--azul);color:var(--azul)}.p2nav .tx{flex:1;min-width:0}
  .p2nav .p2it.act{border:1.5px solid var(--azul);padding:8.5px 11.5px;color:var(--azul);font-weight:600}
  .p2nav .bd{flex:none;min-width:24px;height:22px;display:inline-grid;place-items:center;padding:0 7px;border-radius:999px;font-size:12.5px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
  .p2nav .bd.pend{background:#FFF1D6;color:#7A5410}.p2nav .bd.mal{background:#FDE3E1;color:#A11D1D}
  .p2proc button{position:relative}.p2proc .bd{position:absolute;top:-7px;right:-5px;min-width:22px;height:20px;font-size:11.5px;padding:0 6px;box-shadow:0 0 0 2px #fff}
  .p2gen>button .bd+.flecha{margin-left:0}
  .p2gens{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .p2gen{grid-column:1/-1;min-width:0}.p2gen.p2med:not(.abierto){grid-column:auto}.p2gens>.p2gen.p2med:last-child:nth-child(odd){grid-column:1/-1}.p2gens>.p2gen.p2med:last-child:nth-child(odd)>button .flecha{display:block}
  .p2gen>button{display:flex;align-items:center;gap:8px;width:100%;padding:10px;border:1px solid var(--borde);border-radius:10px;background:#fff;font-size:14.5px;font-weight:500;color:var(--texto);text-align:left}
  .p2gen>button .ico{width:19px;height:19px;color:var(--gris)}.p2gen>button .flecha{margin-left:auto;width:15px;height:15px;transition:transform .15s}.p2gen.abierto>button .flecha{transform:rotate(90deg)}
  .p2gen.p2med:not(.abierto)>button .flecha{display:none}
  .p2gen>button:hover{border-color:var(--azul)}.p2gen.tiene>button{border-color:var(--azul);color:var(--azul);font-weight:600}.p2gen.tiene>button .ico{color:var(--azul)}
  .p2gen.solo.act>button{border-width:1.5px;padding:9.5px}
  .p2gen .sub{display:none;flex-direction:column;gap:5px;margin-top:5px;padding:8px;border-radius:12px;background:#F1F3EE}.p2gen.abierto .sub{display:flex}
  .p2migas{display:inline-flex;align-items:center;gap:6px;margin-left:10px;font-size:12.5px;font-weight:600;color:var(--gris)}.p2migas .ico{width:16px;height:16px;color:var(--azul)}.p2migas b{color:var(--azul)}
  .p2nav .p2mas{display:none;width:100%;padding:9px 10px;border:1px solid var(--borde);border-radius:10px;background:#fff;font-size:14px;font-weight:600;color:var(--azul)}
  @media (max-width:820px){body.lat #nav.p2nav{padding:10px}}
  .rlay>*{min-width:0}   /* en el celular la tabla se desplaza dentro de su caja en vez de ensanchar la página */
  @media (max-width:820px){.p2nav .p2mas{display:block}.p2nav.p2corto .p2paso:not(.act),.p2nav.p2corto .p2gen:not(.tiene),.p2nav.p2corto .p2lbl.gen{display:none}}
  /* Hoy */
  .p2h{max-width:1200px}.p2h h2{margin:0 0 2px}.p2h>.nota{margin:0 0 14px}
  .p2al{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.p2al button{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:7px 14px;font:inherit;font-weight:600;font-size:13.5px;border:1px solid #F3C2C2;background:#FDECEC;color:#A11D1D;cursor:pointer}
  .p2al button .ico{width:16px;height:16px}.p2al button.amb{border-color:#F1D29A;background:#FFF6E6;color:#7A5410}.p2al .ok{display:inline-flex;align-items:center;gap:6px;color:var(--ok);font-weight:600}.p2al .ok .ico{width:18px;height:18px}
  .p2fila{background:#fff;border:1px solid var(--borde);border-radius:16px;padding:14px 16px 16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(16,24,40,.04)}
  .p2fila.sel{border-color:var(--azul);box-shadow:0 0 0 3px rgba(20,94,193,.12)}
  .p2fila>header{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:0;border:0;background:none;box-shadow:none;position:static;height:auto;min-height:0}
  .p2fila>header .pi{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--azulf);color:var(--azul)}.p2fila>header .pi .ico{width:24px;height:24px}
  .p2fila>header div{flex:1;text-align:left;min-width:0}.p2fila>header b{font-size:17px;display:block}.p2fila>header small{color:var(--gris);font-size:13px}
  .p2fila>header button{margin-left:auto;border:1px solid var(--borde);background:#fff;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px;font-weight:600;color:var(--azul);cursor:pointer}.p2fila>header button:hover{border-color:var(--azul)}
  .p2pipe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;position:relative}
  .p2t{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;text-align:left;padding:12px 14px;border-radius:12px;border:1.5px solid var(--borde);background:#FBFBF9;font:inherit;cursor:pointer;min-height:118px}
  .p2t:not(:last-child)::after{content:'';position:absolute;right:-17px;top:50%;width:10px;height:10px;border-top:2px solid #C9CDC4;border-right:2px solid #C9CDC4;transform:translateY(-50%) rotate(45deg)}
  .p2t:hover:not([disabled]){border-color:var(--azul);box-shadow:0 6px 16px rgba(16,24,40,.08)}
  .p2t>span{width:100%}.p2t .cab{display:flex;justify-content:flex-start;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--gris)}.p2t .cab .ico{width:18px;height:18px;margin-left:auto}
  .p2t .num{font-size:26px;font-weight:700;line-height:1;color:var(--texto);font-variant-numeric:tabular-nums}.p2t .num span{font-size:15px;font-weight:600;color:var(--gris)}
  .p2t .lab{font-size:12.5px;color:var(--gris)}
  .p2t .bar{height:6px;border-radius:9px;background:#E8EBE4;overflow:hidden;margin-top:auto}.p2t .bar i{display:block;height:100%;border-radius:9px;background:#F2B036}
  .p2t .msg{font-size:12px;font-weight:600;line-height:1.3}
  .p2t.ok{background:#F2FAF0;border-color:#B9DDB2}.p2t.ok .cab .ico,.p2t.ok .msg{color:var(--ok)}.p2t.ok .bar i{background:var(--ok)}
  .p2t.pend .cab .ico{color:#C98A10}.p2t.pend .msg{color:#7A5410}
  .p2t.mal{background:#FFF6F6;border-color:#F3C2C2}.p2t.mal .cab .ico,.p2t.mal .msg{color:#B42318}.p2t.mal .bar i{background:#E0564B}
  .p2t.vac{opacity:.6;cursor:default}.p2t.vac.ir{opacity:1;cursor:pointer}.p2t.vac .cab .ico{color:#9AA19A}
  .p2ley{display:flex;flex-wrap:wrap;gap:14px;margin:4px 0 0;font-size:12px;color:var(--gris)}.p2ley span{display:inline-flex;align-items:center;gap:5px}.p2ley .ico{width:15px;height:15px}
  .p2ley .ok .ico{color:var(--ok)}.p2ley .pend .ico{color:#C98A10}.p2ley .mal .ico{color:#B42318}
  @media (max-width:1180px){.p2pipe{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.p2t:not(:last-child)::after{display:none}}
  @media (max-width:520px){.p2fila>header{flex-wrap:wrap}.p2fila>header button{margin-left:0}}`;
  document.head.appendChild(css);

  function pintarMenu() {
    const d = disponibles(); if (!tieneProc(proc)) proc = Object.keys(PROC).find(tieneProc) || proc; const P = PROC[proc];
    const K = cuentas(), bd = x => x && x[0] > 0 ? `<span class="bd ${x[1]}" title="${esc(x[2])}" aria-label="${x[0]} ${esc(x[2])}">${x[0] > 99 ? '99+' : x[0]}</span>` : '';
    const item = ([t, l]) => hay(t) ? `<button type="button" class="p2it${actual === t ? ' act' : ''}" data-p2t="${t}"${actual === t ? ' aria-current="page"' : ''}><span class="tx">${esc(l)}</span>${bd(K.pag[t])}</button>` : '';
    const pasos = P.pasos.map(([n, items], i) => { const h = items.map(item).join(''); if (!h) return '';
      return `<div class="p2paso${pasoDe(actual) === i ? ' act' : ''}"><div class="ph"><span class="n">${i + 1}</span>${n}</div>${h}</div>`; }).join('');
    const ca = comunDe(actual);
    const comunes = COMUNES.map(([k, n, items]) => { const h = items.map(item).join(''); if (!h) return '';
      return `<div class="p2gen${k !== 'config' ? ' p2med' : ''}${abiertos.has(k) || ca === k ? ' abierto' : ''}${ca === k ? ' tiene' : ''}"><button type="button" data-p2g="${k}" aria-expanded="${abiertos.has(k) || ca === k}">${IC[k]} <span class="tx">${n}</span>${abiertos.has(k) || ca === k ? '' : bd(K.gen[k])}${IC.mas.replace('class="ico"', 'class="ico flecha"')}</button><div class="sub">${h}</div></div>`; }).join('');
    const sueltos = SUELTOS.filter(([t]) => d.has(t)).map(([t, l, i]) => `<div class="p2gen solo${actual === t ? ' act tiene' : ''}"><button type="button" data-p2t="${t}"${actual === t ? ' aria-current="page"' : ''}>${IC[i]} ${esc(l)}</button></div>`).join('');
    const nav = $('#nav'), todas = [...new Set(Object.values(PROC).flatMap(p => p.pasos.flatMap(x => x[1].map(y => y[0]))).concat(SUELTOS.map(x => x[0]), COMUNES.flatMap(c => c[2].map(x => x[0]))))].filter(t => !esLink(t) && hay(t));
    if (todas.length <= 1 && !veHoy()) { nav.innerHTML = ''; nav.classList.remove('p2nav'); document.body.classList.remove('lat'); return; }
    nav.classList.add('p2nav'); nav.classList.toggle('p2corto', !expandido);
    const nProc = Object.keys(PROC).filter(tieneProc).length;
    nav.innerHTML = `${veHoy() ? `<button type="button" class="p2hoy${actual === 'hoy' ? ' act' : ''}" data-p2="hoy">${IC.hoy} Hoy</button>` : ''}
      <span class="p2lbl"${nProc < 2 ? ' hidden' : ''}>Proceso</span><div class="p2proc"${nProc < 2 ? ' hidden' : ''} role="group" aria-label="Proceso">${Object.entries(PROC).filter(([k]) => tieneProc(k)).map(([k, p]) => `<button type="button" data-p2p="${k}" class="${proc === k ? 'act' : ''}" aria-pressed="${proc === k}" title="${p.t || p.n}">${IC[k]}${p.n}${bd(K.proc[k])}</button>`).join('')}</div>
      <button type="button" class="p2mas" data-p2="mas" aria-expanded="${expandido}"${todas.length <= 2 ? ' hidden' : ''}>${expandido ? 'Ocultar pasos ▴' : 'Ver todos los pasos y opciones ▾'}</button>
      <div class="p2pasos">${pasos}</div>${sueltos || comunes ? `<span class="p2lbl gen">General</span><div class="p2gens">${sueltos}${comunes}</div>` : ''}`;
    document.body.classList.add('lat'); document.body.classList.remove('en-inicio');
    const pi = pasoDe(actual), su = SUELTOS.find(x => x[0] === actual), cn = su ? [su[2], su[1]] : ca && COMUNES.find(c => c[0] === ca);
    if (veHoy() && !H.cargando && (!H.d || Date.now() - H.t > 60000)) cargar().then(() => pintarMenu(), () => {});
    $('#hTitulo').innerHTML = `Logística${actual === 'hoy' ? '' : `<span class="p2migas">${cn ? IC[cn[0]] + ' <b>' + cn[1] + '</b>' : IC[proc] + ` ${P.n} · <b>${pi != null ? (pi + 1) + ' ' + P.pasos[pi][0] : ''}</b>`}</span>`}`;
  }
  // Deja en cada pantalla solo los grupos del proceso elegido (p. ej. en Domicilios no aparece «Envíos nacionales»)
  function filtrarGrupos() {
    if (actual === 'nv-reportar') document.querySelectorAll('#vista h2').forEach(h => {     // el formulario es compartido; aquí se llama Producto no conforme
      const t = h.textContent.trim(); if (t === 'Reportar una novedad a Servicio al cliente') h.textContent = 'Producto no conforme'; else if (t === 'Reportar novedad') h.textContent = 'Reportar producto no conforme'; });
    if (comunDe(actual) || actual === 'hoy') return;
    const ok = new Set([...PROC[proc].g, '', 'hist']);
    document.querySelectorAll('#vista .ptabs button[data-a]').forEach(b => { if (GR_ACC.includes(b.dataset.a)) b.hidden = !ok.has(b.dataset.e); });
  }
  new MutationObserver(() => filtrarGrupos()).observe($('#vista'), { childList:true, subtree:true });
  // Antes de abrir una pantalla, se ajustan sus filtros al proceso
  function contexto(t) {
    const g = PROC[proc].g;
    if (t.startsWith('di-')) S.modulo = 'distribuidores';
    if (TABS_PARTE_VAL.includes(t)) { cambiarParteVal(proc === 'env' ? 'env' : 'dom'); if (!g.includes(V.grupo)) V.grupo = g[0]; V.grupoElegido = true; }
    if (t === 'v-emp') { if (!g.includes(V.empGrupo)) V.empGrupo = g[0]; V.empElegido = true; }
    if (t === 'pedidos') { if (!g.includes(S.grupoP)) S.grupoP = g[0]; S.grupoElegido = true; S.vistaP = ''; }
    if (t === 'e-pedidos' || t === 'e-mapa') { E.verAtrasados = false; if (E.grupo && !g.includes(E.grupo)) E.grupo = ''; E.grupoElegido = true; }
  }
  function abrir(t) {
    if (t === 'x-noent') return verNoEnt();
    if (t === 'x-rastreo') { location.href = '../servicio/#envios'; return; }
    if (t === 'x-capacidad') { location.href = 'capacidad/'; return; }
    contexto(t); ir(t);
  }

  const irOrig = ir;
  ir = function (tab) {
    const pr = procDe(tab); if (pr && pasoDe(tab) == null) proc = pr;     // una página de otro proceso (p. ej. desde un enlace) cambia el proceso
    irOrig(tab); actual = tab; pintarMenu(); filtrarGrupos();
  };
  verInicio = function () {
    if (!veHoy()) { const t = Object.values(PROC).flatMap(p => p.pasos.flatMap(x => x[1].map(y => y[0]))).concat(SUELTOS.map(x => x[0]), COMUNES.flatMap(c => c[2].map(x => x[0]))).find(t => !esLink(t) && hay(t));
      if (t) return abrir(t); }
    actual = 'hoy'; S.modulo = 'inicio'; S.tab = ''; pintarMenu(); verHoy(); };
  function verNoEnt() { proc = 'dom'; E.verAtrasados = false; E.fecha = S.hoy; E.grupo = ''; E.grupoElegido = true; E.filtro = 'no_entregado'; E.vista = ''; E.abierto = null; ir('e-pedidos'); actual = 'x-noent'; pintarMenu(); }

  $('#nav').addEventListener('click', ev => {
    const b = ev.target.closest('[data-p2],[data-p2t],[data-p2p],[data-p2g]'); if (!b) return; ev.stopPropagation(); ev.preventDefault();
    if (b.dataset.p2t) { expandido = false; return abrir(b.dataset.p2t); }
    if (b.dataset.p2g) { const k = b.dataset.p2g; abiertos.has(k) ? abiertos.delete(k) : abiertos.add(k); return pintarMenu(); }
    if (b.dataset.p2p) { const ant = pasoDe(actual); proc = b.dataset.p2p; localStorage.setItem('log2-proc', proc);
      if (actual === 'hoy' || comunDe(actual)) { pintarMenu(); if (actual === 'hoy') pintarHoy(); return; }
      const ps = PROC[proc].pasos, disp = l => l.find(([t]) => !esLink(t) && hay(t)), prim = (ant != null && disp(ps[ant][1])) || ps.map(x => disp(x[1])).find(Boolean);
      return prim ? abrir(prim[0]) : verInicio(); }
    const a = b.dataset.p2; if (a === 'mas') { expandido = !expandido; return pintarMenu(); }
    expandido = false; if (a === 'hoy') verInicio();
  }, true);

  /* ---------- Hoy: los tres procesos, cada uno con sus 4 pasos ---------- */
  const H = { d:null };
  const procEnt = x => x.grupo_val === 'distribuidores' || x.modo === 'tercerizado' ? 'b2b' : (x.modo === 'envio' || (!x.modo && !esLocal(x.ciudad))) ? 'env' : 'dom';
  const procGr = g => g === 'distribuidores' ? 'b2b' : g === 'nacional' ? 'env' : 'dom';
  const tplGuiaOk = t => /coordinadora|interrapid/i.test(norm(t || ''));
  // Datos del día: los usan Hoy y los contadores del menú (se recargan si tienen más de un minuto)
  function cargar() {
    if (H.cargando) return H.cargando;
    return H.cargando = (async () => {
      if (!S.hoy) S.hoy = await rpc('hoy');
      const d = S.hoy, ok = r => (r && !r.error ? r.data : null);
      // Una sola consulta liviana con lo que usan Hoy y el menú; si nada cambió desde la anterior, el servidor solo responde «igual»
      const m = await rpc('log_menu', { p_fecha:d, p_pv:!!hay('pv-emp'), p_firma:(H.d && H.f) || null }).catch(() => null);
      if (m && m.igual && H.d) { H.t = Date.now(); return; }
      if (m && m.firma) {
        H.f = m.firma;
        H.d = { val:m.val || [], prep:m.prep || [], ent:m.ent || [], gui:m.gui || [], res:m.res || {}, alp:Array.isArray(m.alp) ? m.alp : [], alv:m.alv || {}, pv:m.pv || [] }; H.t = Date.now();
        return;
      }
      // Respaldo: la forma anterior (varias consultas)
      H.f = null;
      const [val, prep, ent, gui, res, alp, alv, pv] = await Promise.all([
        sb.from('val_pedidos').select('grupo,estado,aprobado,enviado,dir_ok').eq('fecha', d).then(ok, () => null),
        rpc('obtener_pedidos', { p_fecha:d }).catch(() => null),
        sb.from('ent_pedidos').select('id,estado,ciudad,modo,plataforma,ruta_id,grupo_val,transportadora').eq('fecha', d).limit(3000).then(ok, () => null),
        sb.from('ent_guias').select('pedido_id,aviso_estado,transportadora').eq('fecha', d).then(ok, () => null),
        rpc('resumen_inicio').catch(() => null), rpc('prep_alertas_pendientes').catch(() => null), rpc('val_alertas').catch(() => null),
        hay('pv-emp') ? rpc('pv_lista', { p_fecha:d }).catch(() => null) : null]);
      H.d = { val:val || [], prep:(prep && prep.pedidos) || [], ent:ent || [], gui:gui || [], res:res || {}, alp:Array.isArray(alp) ? alp : [], alv:alv || {}, pv:(pv && pv.empaques) || [] }; H.t = Date.now();
    })().finally(() => { H.cargando = null; });
  }
  async function verHoy() {
    $('#vista').innerHTML = '<p class="nota">Cargando…</p>';
    try { await cargar(); } catch (e) { $('#vista').innerHTML = `<div class="caja"><div class="vacio">${ico('alerta')}<span>No se pudo cargar el resumen del día: ${esc(traducir(e))}</span></div></div>`; return; }
    pintarHoy(); pintarMenu();
  }
  // Conteo por proceso (lo usan Hoy y el menú)
  function contar(D) {
    const c = {};
    Object.keys(PROC).forEach(k => c[k] = { va:0, vok:0, vinc:0, vdir:0, pn:0, pe:0, pf:0, en:0, ent:0, ruta:0, sin:0, noe:0, trans:0, guia:0, avis:0, porav:0, asig:0, man:0, tar:0, sinGuia:0, alp:0 });
    D.val.filter(x => !['eliminado', 'ignorado'].includes(x.estado)).forEach(x => { const o = c[procGr(x.grupo)]; o.va++; if (x.estado === 'ok' || x.aprobado) o.vok++; else o.vinc++; if (!x.enviado && !x.dir_ok) o.vdir++; });
    D.prep.forEach(p => { const o = c[procGr(p.grupo)], k = p.calculo || {}; o.pn++; if (Number(k.n_pesajes) > 0) { o.pe++; if (k.estado === 'fuera') o.pf++; } });
    const gp = new Map(); D.gui.forEach(g => { const l = gp.get(g.pedido_id) || []; l.push(g); gp.set(g.pedido_id, l); });
    D.ent.forEach(x => { const o = c[procEnt(x)]; o.en++; if (x.grupo_val === 'tarde') o.tar++; else o.man++;
      if (x.estado === 'entregado') o.ent++; else if (x.estado === 'no_entregado') o.noe++; else if (x.ruta_id) o.ruta++; else o.sin++;
      if (x.plataforma || x.modo) o.asig++; if (x.plataforma) o.trans++; const gs = gp.get(x.id) || []; if (gs.length) o.guia++;
      if (gs.some(g => g.aviso_estado === 'enviado')) o.avis++; else if (gs.some(g => tplGuiaOk(g.transportadora || x.transportadora))) o.porav++;
      if (x.plataforma && !gs.length && x.estado !== 'entregado') o.sinGuia++; });
    // cambios por retirar en Preparación: al proceso del pedido (si no se encuentra, a Local)
    const grN = new Map(D.prep.map(p => [String(p.numero), p.grupo])); D.alp.forEach(a => c[procGr(grN.get(String(a.numero)))].alp++);
    // Punto de venta: solicitudes de empaque (las canceladas no cuentan); pf = urgentes por empacar, alp = peso que no coincide con Ventas
    (D.pv || []).filter(x => x.estado !== 'cancelado').forEach(x => { const o = c.pv; o.pn++; if (x.estado === 'empacado') o.pe++; else if (x.urgente) o.pf++; if (x.cruce === 'no_coincide') o.alp++; });
    return c;
  }
  // Contadores del menú: [cantidad, 'mal' (por resolver) o 'pend' (pendiente), descripción]
  function cuentas() {
    const K = { pag:{}, gen:{}, proc:{} }; if (!H.d) return K;
    const D = H.d, n = x => Number(x) || 0, c = contar(D), r = D.res || {}, e = r.entregas || {}, al = D.alv || {};
    // pendientes de las páginas de un proceso (solo las que el usuario puede abrir)
    const pags = k => { const o = c[k], m = {}, pon = (t, x, tipo, txt) => { if (n(x) > 0 && hay(t)) m[t] = [n(x), tipo, txt]; };
      if (k === 'dom' || k === 'env') { const v = al[k] || {}; pon('v-val', v.dia, 'mal', 'por revisar'); pon('v-inc', v.inc, 'mal', 'con inconsistencias'); pon('v-dir', v.dir, 'pend', 'direcciones por confirmar'); }
      if (k === 'pv') { pon('pv-emp', o.pn - o.pe + o.alp, o.pf || o.alp ? 'mal' : 'pend', 'por empacar o con el peso por revisar'); return m; }
      pon('pedidos', o.pn - o.pe + o.alp, o.pf || o.alp ? 'mal' : 'pend', 'por empacar o con cambios por retirar');
      if (k === 'dom') { pon('e-pedidos', o.sin, 'pend', 'sin ruta'); pon('x-noent', e.no_entregados, 'mal', 'no entregados sin reprogramar'); }
      if (k === 'env') { pon('e-nac', o.en - o.trans, 'mal', 'sin transportadora'); pon('e-guias', o.sinGuia, 'pend', 'sin guía'); pon('e-guiasn', o.porav, 'pend', 'guías por avisar al cliente'); }
      if (k === 'b2b') pon('e-dist', o.en - o.asig, 'pend', 'sin asignar');
      return m; };
    K.pag = pags(proc);
    [['r-docs', r.recepcion, 'recepciones abiertas'], ['i-conteos', r.inventario, 'conteos abiertos']].forEach(([t, x, txt]) => { if (n(x) > 0 && hay(t)) K.pag[t] = [n(x), 'pend', txt]; });
    COMUNES.forEach(([k, , items]) => { const l = items.map(([t]) => K.pag[t]).filter(Boolean); if (l.length) K.gen[k] = [l.reduce((a, x) => a + x[0], 0), l.some(x => x[1] === 'mal') ? 'mal' : 'pend', 'pendientes']; });
    // total de cada proceso (Inconsistencias y Direcciones ya van dentro de Pedidos del día)
    Object.keys(PROC).forEach(k => { const l = Object.entries(pags(k)).filter(([t]) => t !== 'v-inc' && t !== 'v-dir').map(x => x[1]);
      const t = l.reduce((a, x) => a + x[0], 0); if (t > 0) K.proc[k] = [t, l.some(x => x[1] === 'mal') ? 'mal' : 'pend', 'pendientes en ' + PROC[k].n]; });
    return K;
  }

  const DEST = { 'val-dom':['dom', 'v-val'], 'val-env':['env', 'v-val'], 'val-b2b':['b2b', 'di-pedidos'], 'prep-dom':['dom', 'pedidos'], 'prep-env':['env', 'pedidos'], 'prep-b2b':['b2b', 'pedidos'],
    'desp-dom':['dom', 'e-pedidos'], 'desp-env':['env', 'e-guias'], 'desp-trans':['env', 'e-nac'], 'desp-b2b':['b2b', 'e-dist'], 'seg-noe':['dom', 'x-noent'], 'seg-env':['env', 'e-guiasn'],
    'al-prep':[null, 'pedidos'], 'al-rec':[null, 'r-docs'], 'pv':['pv', 'pv-emp'] };
  const accede = acc => !acc || (DEST[acc] && hay(DEST[acc][1]));
  function pintarHoy() {
    if (actual !== 'hoy' || !H.d) return;
    const D = H.d, n = x => Number(x) || 0, c = contar(D);    const r = D.res || {}, e = r.entregas || {}, pl = (k, a, b) => k === 1 ? a : b;
    // casilla: [acción, hechos, total, texto, mensaje si hay algo por resolver, ¿es un problema?]
    const t = (paso, acc, hechos, total, txt, msg, malo, siempre) => { if (!accede(acc)) return `<button type="button" class="p2t vac" disabled><span class="cab">${paso}${IC.vac}</span><span class="lab">Sin acceso a este paso</span></button>`;
      const est = !total ? 'vac' : malo ? 'mal' : hechos >= total ? 'ok' : 'pend';
      return `<button type="button" class="p2t ${est}${siempre ? ' ir' : ''}" ${(total || siempre) && acc ? `data-h="${acc}"` : 'disabled'}><span class="cab">${paso}${IC[est]}</span>
        ${total ? `<span class="num">${hechos}<span> de ${total}</span></span><span class="lab">${txt}</span>` : `<span class="lab">${txt}</span>`}
        ${total ? `<span class="bar"><i style="width:${Math.round(100 * hechos / total)}%"></i></span>` : ''}${msg ? `<span class="msg">${msg}</span>` : est === 'ok' ? '<span class="msg">Listo</span>' : ''}</button>`; };
    const f = {
      dom: o => [t('1 Validar', 'val-dom', o.vok, o.va, o.va ? 'validados' : 'Sin pedidos para validar', [o.vinc && `${o.vinc} con inconsistencias`, o.vdir && `${o.vdir} ${pl(o.vdir, 'dirección', 'direcciones')} por confirmar`].filter(Boolean).join(' · '), o.vinc || o.vdir),
        t('2 Preparar', 'prep-dom', o.pe, o.pn, o.pn ? 'empacados' : 'Sin pedidos para preparar', o.pf ? `${o.pf} fuera de tolerancia` : '', o.pf),
        t('3 Despachar', 'desp-dom', o.ruta + o.ent + o.noe, o.en, o.en ? 'en ruta o entregados' : 'Sin domicilios', o.sin ? `${o.sin} sin ruta` : '', false),
        t('4 Seguimiento', o.noe ? 'seg-noe' : 'desp-dom', o.ent, o.en, o.en ? 'entregados' : 'Sin domicilios', o.noe ? `${o.noe} no ${pl(o.noe, 'entregado', 'entregados')}` : '', o.noe)],
      env: o => [t('1 Validar', 'val-env', o.vok, o.va, o.va ? 'validados' : 'Sin pedidos para validar', [o.vinc && `${o.vinc} con inconsistencias`, o.vdir && `${o.vdir} ${pl(o.vdir, 'dirección', 'direcciones')} por confirmar`].filter(Boolean).join(' · '), o.vinc || o.vdir),
        t('2 Preparar', 'prep-env', o.pe, o.pn, o.pn ? 'empacados' : 'Sin pedidos para preparar', o.pf ? `${o.pf} fuera de tolerancia` : '', o.pf),
        t('3 Despachar', o.en - o.trans ? 'desp-trans' : 'desp-env', o.guia, o.en, o.en ? 'con guía' : 'Sin envíos', o.en - o.trans ? `${o.en - o.trans} sin transportadora` : '', o.en - o.trans),
        t('4 Seguimiento', 'seg-env', o.avis, o.guia, o.guia ? 'guías avisadas al cliente' : 'Sin guías todavía', o.porav ? `${o.porav} por avisar` : '', o.porav)],
      b2b: o => [t('1 Validar', 'val-b2b', 0, 0, 'Pedidos de distribuidores y validación con Onyx', '', false, true),
        t('2 Preparar', 'prep-b2b', o.pe, o.pn, o.pn ? 'empacados' : 'Sin pedidos para preparar', o.pf ? `${o.pf} fuera de tolerancia` : '', o.pf),
        t('3 Despachar', 'desp-b2b', o.asig, o.en, o.en ? 'con despacho asignado' : 'Sin pedidos', o.en - o.asig ? `${o.en - o.asig} sin asignar` : '', false),
        t('4 Seguimiento', 'desp-b2b', o.ent, o.en, o.en ? 'entregados' : 'Sin pedidos', '', false)],
      pv: o => [t('1 Empacar', 'pv', o.pe, o.pn, o.pn ? 'empacados' : 'Sin pedidos para punto de venta', [o.pf && `${o.pf} ${pl(o.pf, 'urgente', 'urgentes')} por empacar`, o.alp && `${o.alp} con el peso por revisar`].filter(Boolean).join(' · '), o.pf || o.alp, true)] };
    const sub = (k, o) => { const tot = Math.max(o.va, o.pn, o.en); if (!tot) return 'Sin pedidos hoy';
      return `${tot} ${pl(tot, 'pedido', 'pedidos')}` + (k === 'dom' && o.en ? ` · mañana ${o.man} · tarde ${o.tar}` : ''); };
    const filas = Object.entries(PROC).filter(([k]) => tieneProc(k)).map(([k, p]) => `<section class="p2fila${proc === k ? ' sel' : ''}"><header><span class="pi">${IC[k]}</span><div><b>${p.t || p.n}</b><small>${sub(k, c[k])}</small></div>
      <button type="button" data-hp="${k}">Ver ${p.n} →</button></header><div class="p2pipe">${f[k](c[k]).join('')}</div></section>`).join('');
    const al = [[c.dom.vinc + c.env.vinc, 'pedido con inconsistencias', 'pedidos con inconsistencias', c.dom.vinc ? 'val-dom' : 'val-env'],
      [D.alp.length, 'cambio por retirar en Preparación', 'cambios por retirar en Preparación', 'al-prep'],
      [n(e.no_entregados), 'domicilio no entregado sin reprogramar', 'domicilios no entregados sin reprogramar', 'seg-noe'],
      [c.env.en - c.env.trans, 'envío sin transportadora', 'envíos sin transportadora', 'desp-trans'], [c.env.porav, 'guía por avisar al cliente', 'guías por avisar al cliente', 'seg-env'],
      [n(r.recepcion), 'recepción de producto abierta', 'recepciones de producto abiertas', 'al-rec', 'amb']].filter(x => x[0] > 0 && accede(x[3]));
    const hoyTxt = new Date().toLocaleDateString('es-CO', { weekday:'long', day:'numeric', month:'long', timeZone:'America/Bogota' });
    $('#vista').innerHTML = `<div class="p2h"><h2>Hoy · ${esc(hoyTxt)}</h2><p class="nota">Cómo va cada proceso, paso por paso. Toca una casilla para ir a ese paso.</p>
      <div class="p2al">${al.length ? al.map(([k, a, b, acc, cl]) => `<button type="button" class="${cl || ''}" data-h="${acc}">${IC.mal} ${k} ${pl(k, a, b)}</button>`).join('') : `<span class="ok">${IC.ok} Sin pendientes urgentes</span>`}</div>
      ${filas}<div class="p2ley"><span class="ok">${IC.ok} Listo</span><span class="pend">${IC.pend} En curso</span><span class="mal">${IC.mal} Hay algo por resolver</span><span>${IC.vac} Sin pedidos</span></div></div>`;
  }
  $('#vista').addEventListener('click', ev => {
    if (actual !== 'hoy') return;
    const hp = ev.target.closest('[data-hp]'); if (hp) { ev.stopPropagation(); proc = hp.dataset.hp; localStorage.setItem('log2-proc', proc); const t = PROC[proc].pasos.flatMap(p => p[1].map(y => y[0])).find(t => !esLink(t) && hay(t)); return t && abrir(t); }
    const b = ev.target.closest('[data-h]'); if (!b) return; ev.stopPropagation();
    const x = DEST[b.dataset.h]; if (!x || !accede(b.dataset.h)) return;
    if (x[0]) { proc = x[0]; localStorage.setItem('log2-proc', proc); } abrir(x[1]);
  }, true);
  // Los contadores se actualizan solos cada 2 minutos mientras la página está a la vista
  setInterval(() => { if (document.hidden || !S.perfil || !veHoy()) return; H.t = 0; cargar().then(() => { if (actual === 'hoy') pintarHoy(); pintarMenu(); }, () => {}); }, 120000);
  // Si la página ya alcanzó a pintarse con el menú anterior (la sesión responde antes de cargar este archivo), se pinta de nuevo
  if (S.perfil && S.perm.size) { if (S.modulo === 'inicio' || !S.tab) verInicio(); else ir(S.tab); }
})();
