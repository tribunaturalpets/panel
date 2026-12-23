/* Reportar una novedad a Servicio al cliente (la misma forma que usa la mercaderista).
   Cada reporte crea un ticket en estado Preliminar que Servicio al cliente recibe en su pestaña «Recepción».
   Por referencia: producto, cantidad, lote, motivo y dos fotos (producto y lote), todo obligatorio; «No tiene lote» quita el lote y su foto.
   Las fotos solo se toman con la cámara en el momento: no hay ningún campo para elegir archivos ni fotos de la galería.
   Uso: TribuNovedad.montar(contenedor, { sb, uid, origen:'logistica', aviso:(texto, tipo) => {} }) */
(function () {
  'use strict';
  var CSS = '\
.tnv{max-width:760px}.tnv h2{margin:0 0 4px;font-size:20px;color:var(--azul)}.tnv .ay{margin:0 0 14px;color:var(--gris);font-size:14px}\
.tnv .caja2{background:#fff;border:1px solid var(--borde);border-radius:14px;padding:16px;margin:0 0 14px}\
.tnv .campo{display:block;font-size:13px;font-weight:600;color:var(--gris);margin:10px 0 4px}\
.tnv input[type=text],.tnv input[type=search],.tnv input:not([type]),.tnv textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--borde);border-radius:10px;background:#fff}\
.tnv .nvp{border:1px solid var(--borde);border-radius:12px;padding:12px 14px;margin:12px 0;background:#FAFBFD}\
.tnv .nvph{display:flex;align-items:center;justify-content:space-between}.tnv .nvph b{font-size:15px}\
.tnv .nvg{display:grid;grid-template-columns:1fr 1fr;gap:10px}\
.tnv .nvsl{display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0 0;color:var(--texto)}\
.tnv .nvf{display:flex;flex-wrap:wrap;gap:10px}\
.tnv .nvfb{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 14px 6px 6px;border:2px dashed var(--borde);border-radius:12px;background:#fff;font-weight:600;color:var(--azul);cursor:pointer;font-size:14px}\
.tnv .nvfb.ok{border-style:solid;border-color:var(--ok);color:var(--ok)}.tnv .nvfb img{width:44px;height:44px;border-radius:8px;object-fit:cover}\
.tnv .lpts{display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:260px;overflow-y:auto}\
.tnv .lpts button{display:flex;justify-content:space-between;gap:10px;text-align:left;padding:10px 12px;border:1px solid var(--borde);border-radius:10px;background:#fff;font:inherit;font-weight:600;cursor:pointer}\
.tnv .lpts button small,.tnv .eleg small{font-weight:400;color:var(--gris)}.tnv .vac{color:var(--gris);font-size:14px;padding:8px 2px}\
.tnv .eleg{display:flex;align-items:center;gap:10px;border:2px solid var(--azul);background:var(--azulf);border-radius:12px;padding:10px 12px}.tnv .eleg div{flex:1}.tnv .eleg b{display:block}\
.tnv button.sec{border:1px solid var(--borde);background:#fff;border-radius:10px;padding:8px 12px;font:inherit;font-weight:600;cursor:pointer;color:var(--azul)}\
.tnv button.sec.conf{background:var(--malf);color:var(--mal);border-color:var(--mal)}\
.tnv button.gran{width:100%;margin-top:14px;padding:14px;border:0;border-radius:12px;background:var(--azul);color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}\
.tnv button.gran:disabled{opacity:.6}.tnv button.mas{width:100%;margin-top:8px;padding:12px;border:1px dashed var(--borde);border-radius:12px;background:#fff;font:inherit;font-weight:600;color:var(--azul);cursor:pointer}\
.tnv .ok1{background:var(--okf);color:var(--ok);border-radius:12px;padding:12px 14px;font-weight:600;margin:0 0 12px}\
.tnv .mis article{border-top:1px solid var(--borde);padding:10px 0}.tnv .mis article:first-of-type{border-top:0}.tnv .mis .l1{display:flex;justify-content:space-between;gap:10px;align-items:center}\
.tnv .mis small{color:var(--gris)}.tnv .mis .pl{font-size:14px;margin-top:3px}\
.tnv .chp{font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;background:var(--neuf);color:var(--gris);white-space:nowrap}.tnv .chp.cur{background:#FFF1DC;color:#8A4B08}.tnv .chp.ok{background:var(--okf);color:var(--ok)}\
#tnvCam{position:fixed;inset:0;z-index:300;background:#000;color:#fff;display:flex;flex-direction:column}#tnvCam[hidden]{display:none}\
#tnvCam .top{display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(0,0,0,.55);position:absolute;left:0;right:0;top:0;z-index:2}#tnvCam .top div{flex:1}#tnvCam .top b{display:block;font-size:17px}\
#tnvCam .x{width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:20px;cursor:pointer}\
#tnvCam .zona{flex:1;position:relative;overflow:hidden;display:grid;place-items:center}#tnvCam video,#tnvCam img{width:100%;height:100%;object-fit:contain;background:#000}\
#tnvCam .msg{position:absolute;inset:0;display:grid;place-items:center;padding:28px;text-align:center;font-size:17px;line-height:1.5}\
#tnvCam .pie{padding:16px 18px;background:#000;display:flex;align-items:center;justify-content:center;gap:14px;min-height:104px}\
#tnvCam .disp{width:76px;height:76px;border-radius:50%;border:5px solid #fff;background:transparent;position:relative;cursor:pointer}#tnvCam .disp::after{content:"";position:absolute;inset:5px;border-radius:50%;background:#fff}\
#tnvCam .b{flex:1;max-width:260px;min-height:56px;border-radius:14px;border:0;font-size:17px;font-weight:700;cursor:pointer}#tnvCam .rep{background:rgba(255,255,255,.16);color:#fff}#tnvCam .usar{background:#5DA9E9;color:#0b2540}\
#tnvCam .est{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.7);padding:12px 16px;text-align:center;z-index:2}#tnvCam .est.mal{background:#B00C19}';
  var EST = { 'Preliminar':['Por recibir', 'cur'], 'En revisión':['Recibida · en revisión', 'ok'], 'Objetada':['Recibida · en revisión', 'ok'], 'Resuelta':['Resuelta', 'ok'], 'Descartada':['Descartada', ''] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' '); }
  function numDe(s) { var n = Number(String(s || '').trim().replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : NaN; }
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone:'America/Bogota' }).format(new Date(d)); }
  function fMom(ts) { try { return new Intl.DateTimeFormat('es-CO', { timeZone:'America/Bogota', day:'numeric', month:'short', hour:'numeric', minute:'2-digit' }).format(new Date(ts)); } catch (e) { return ''; } }

  function montar(raiz, o) {
    var sb = o.sb, uid = o.uid, origen = o.origen || 'logistica';
    var aviso = o.aviso || function (t) { if (t) alert(t); };
    if (!document.getElementById('tnvCss')) { var st = document.createElement('style'); st.id = 'tnvCss'; st.textContent = CSS; document.head.appendChild(st); }
    var S = { refs:[], prods:[], texto:'', abierto:false, ultima:null, lista:[], todas:false, urls:{} };
    var nuevo = function () { return { ref:null, q:'', cantidad:'', lote:'', motivo:'', fp:'', fl:'', sl:false }; };
    var tocado = function (p) { return !!(p.ref || p.cantidad.trim() || p.lote.trim() || p.motivo.trim() || p.fp || p.fl); };
    var nomRef = function (r) { return r.nombre + (r.codigo ? ' · ' + r.codigo : ''); };
    raiz.innerHTML = '<div class="tnv"><div id="tnvZ"></div><div class="caja2 mis" id="tnvL" hidden></div></div>';
    var Z = raiz.querySelector('#tnvZ'), L = raiz.querySelector('#tnvL');

    function borrarFotos(rs) { var l = rs.filter(Boolean); if (!l.length) return; l.forEach(function (r) { if (S.urls[r]) { URL.revokeObjectURL(S.urls[r]); delete S.urls[r]; } });
      try { sb.storage.from('novedades').remove(l).then(function () {}, function () {}); } catch (e) {} }
    function seguro(b, preg, normal) { if (b.classList.contains('conf')) return true; b.classList.add('conf'); b.textContent = preg;
      setTimeout(function () { if (b.isConnected) { b.classList.remove('conf'); b.textContent = normal; } }, 4000); return false; }
    function resultados(i) {
      var c = Z.querySelector('#tnvRl' + i), p = S.prods[i]; if (!c || !p) return;
      var busca = S.refs.length > 5, ws = norm(p.q.trim()).split(' ').filter(Boolean), l = S.refs.filter(function (r) { var n = norm(nomRef(r)); return ws.every(function (w) { return n.indexOf(w) >= 0; }); });
      c.innerHTML = !S.refs.length ? '<div class="vac">No se pudo cargar el catálogo de productos. Recarga la página.</div>'
        : busca && !ws.length ? '<div class="vac">Escribe para buscar entre ' + S.refs.length + ' referencias.</div>'
        : l.length ? l.slice(0, 20).map(function (r) { return '<button type="button" data-rid="' + esc(r.id) + '" data-i="' + i + '">' + esc(r.nombre) + (r.codigo ? '<small>' + esc(r.codigo) + '</small>' : '') + '</button>'; }).join('')
        : '<div class="vac">No hay referencias con ese nombre.</div>';
    }
    function pintar() {
      if (!S.abierto) {
        Z.innerHTML = '<div class="caja2"><h2>Reportar una novedad a Servicio al cliente</h2><p class="ay">Producto en mal estado, faltante u otra novedad con producto: Servicio al cliente la recibe como un ticket.</p>'
          + (S.ultima ? '<div class="ok1" role="status">✓ Novedad N.º ' + esc(S.ultima) + ' enviada a Servicio al cliente.</div>' : '')
          + '<button type="button" class="gran" id="tnvAbrir">Reportar una novedad</button></div>';
        return;
      }
      var foto = function (p, i, k, del) { var r = p[k], u = r && S.urls[r];
        return '<button type="button" class="nvfb' + (r ? ' ok' : '') + '" data-f="' + k + '" data-i="' + i + '">' + (u ? '<img src="' + esc(u) + '" alt="">' : '') + '<span>' + (r ? '✓ Foto ' + del + ' · Cambiar' : '📷 Tomar foto ' + del) + '</span></button>'; };
      var prod = function (p, i) { return '<div class="nvp" id="tnvP' + i + '"><div class="nvph"><b>Producto ' + (i + 1) + '</b><button type="button" class="sec" data-q="' + i + '">Quitar</button></div>'
        + '<span class="campo">Referencia</span>'
        + (p.ref ? '<div class="eleg"><div><b>' + esc(p.ref.nombre) + '</b>' + (p.ref.codigo ? '<small>' + esc(p.ref.codigo) + '</small>' : '') + '</div><button type="button" class="sec" data-rc="' + i + '">Cambiar</button></div>'
          : (S.refs.length > 5 ? '<input id="tnvRq' + i + '" data-rq="' + i + '" type="search" autocomplete="off" placeholder="Buscar producto" aria-label="Buscar la referencia del producto ' + (i + 1) + '" value="' + esc(p.q) + '">' : '') + '<div class="lpts" id="tnvRl' + i + '"></div>')
        + '<div class="nvg"><label><span class="campo">Cantidad</span><input data-k="cantidad" data-i="' + i + '" inputmode="decimal" autocomplete="off" value="' + esc(p.cantidad) + '"></label>'
        + '<label><span class="campo">Lote</span><input data-k="lote" data-i="' + i + '" autocomplete="off" autocapitalize="characters" placeholder="' + (p.sl ? 'Sin lote' : 'Ej.: L6330') + '" value="' + (p.sl ? '' : esc(p.lote)) + '"' + (p.sl ? ' disabled' : '') + '></label></div>'
        + '<label class="nvsl"><input type="checkbox" data-sl="' + i + '"' + (p.sl ? ' checked' : '') + '> No tiene lote</label>'
        + '<label><span class="campo">Motivo de la novedad</span><input data-k="motivo" data-i="' + i + '" autocomplete="off" maxlength="500" placeholder="Ej.: empaque roto" value="' + esc(p.motivo) + '"></label>'
        + '<span class="campo">Fotos (con la cámara)</span><div class="nvf">' + foto(p, i, 'fp', 'del producto') + (p.sl ? '' : foto(p, i, 'fl', 'del lote')) + '</div></div>'; };
      Z.innerHTML = '<div class="caja2"><h2>Reportar novedad</h2><p class="ay">Añade cada producto con novedad; todos sus datos y las dos fotos son obligatorios (si no hay lote, marca «No tiene lote» y no se piden el lote ni su foto).</p>'
        + S.prods.map(prod).join('')
        + '<button type="button" class="mas" id="tnvMasP">+ Añadir ' + (S.prods.length ? 'otro ' : '') + 'producto</button>'
        + '<label><span class="campo" style="margin-top:16px">Comentario (opcional)</span><textarea id="tnvTx" rows="3" maxlength="2000" placeholder="Algo más que quieras contar."></textarea></label>'
        + '<button type="button" class="gran" id="tnvEnv">Enviar novedad</button><button type="button" class="mas" id="tnvCan">Cancelar</button></div>';
      Z.querySelector('#tnvTx').value = S.texto;
      S.prods.forEach(function (p, i) { if (!p.ref) resultados(i); });
    }
    Z.addEventListener('input', function (ev) { var t = ev.target, d = t.dataset;
      if (t.id === 'tnvTx') S.texto = t.value;
      else if (d.rq != null) { S.prods[+d.rq].q = t.value; resultados(+d.rq); }
      else if (d.sl != null) { var p = S.prods[+d.sl]; p.sl = t.checked; if (p.sl) { borrarFotos([p.fl]); p.fl = ''; p.lote = ''; } pintar(); }
      else if (d.k) S.prods[+d.i][d.k] = t.value; });
    Z.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; var d = b.dataset, p, c, x;
      if (b.id === 'tnvAbrir') { S.abierto = true; S.ultima = null; S.texto = ''; S.prods = [nuevo()]; pintar(); x = Z.querySelector('#tnvRq0'); if (x) x.focus(); }
      else if (b.id === 'tnvEnv') enviar();
      else if (b.id === 'tnvCan') { if ((S.prods.some(tocado) || S.texto.trim()) && !seguro(b, '¿Descartar el reporte? Toca otra vez', 'Cancelar')) return;
        borrarFotos([].concat.apply([], S.prods.map(function (q) { return [q.fp, q.fl]; }))); S.abierto = false; S.prods = []; S.texto = ''; pintar(); }
      else if (b.id === 'tnvMasP') { S.prods.push(nuevo()); pintar(); var n = S.prods.length - 1; c = Z.querySelector('#tnvP' + n); if (c) c.scrollIntoView({ block:'start', behavior:'smooth' }); x = Z.querySelector('#tnvRq' + n); if (x) x.focus({ preventScroll:true }); }
      else if (d.q != null) { p = S.prods[+d.q]; if (tocado(p) && !seguro(b, '¿Quitar?', 'Quitar')) return; borrarFotos([p.fp, p.fl]); S.prods.splice(+d.q, 1); pintar(); }
      else if (d.rid != null) { p = S.prods[+d.i]; p.ref = S.refs.filter(function (r) { return r.id === d.rid; })[0] || null; p.q = ''; pintar(); c = Z.querySelector('#tnvP' + d.i + ' [data-k=cantidad]'); if (c) c.focus({ preventScroll:true }); }
      else if (d.rc != null) { S.prods[+d.rc].ref = null; pintar(); x = Z.querySelector('#tnvRq' + d.rc); if (x) x.focus({ preventScroll:true }); }
      else if (d.f) tomarFoto(+d.i, d.f); });

    async function enviar() {
      var falla = function (i, m, campo) { aviso(m, 'mal'); var c = Z.querySelector('#tnvP' + i); if (c) c.scrollIntoView({ block:'center', behavior:'smooth' }); var x = campo && c && c.querySelector(campo); if (x) x.focus({ preventScroll:true }); };
      var llenos = S.prods.filter(tocado);
      if (!llenos.length) { if (!S.prods.length) { S.prods = [nuevo()]; pintar(); } return falla(0, 'El reporte debe incluir al menos un producto. Llena los datos del producto 1.', '[data-rq]'); }
      if (llenos.length !== S.prods.length) { S.prods = llenos; pintar(); }
      for (var i = 0; i < S.prods.length; i++) { var p = S.prods[i], n = i + 1;
        if (!p.ref) return falla(i, 'Elige la referencia del producto ' + n + ' o quítalo.', '[data-rq]');
        if (!p.cantidad.trim()) return falla(i, 'Al producto ' + n + ' le falta la cantidad.', '[data-k=cantidad]');
        if (!(numDe(p.cantidad) > 0)) return falla(i, 'La cantidad del producto ' + n + ' debe ser un número mayor que cero.', '[data-k=cantidad]');
        if (!p.sl && !p.lote.trim()) return falla(i, 'Al producto ' + n + ' le falta el lote. Si no lo tiene, marca «No tiene lote».', '[data-k=lote]');
        if (!p.motivo.trim()) return falla(i, 'Al producto ' + n + ' le falta el motivo de la novedad.', '[data-k=motivo]');
        if (!p.fp || (!p.sl && !p.fl)) return falla(i, 'Al producto ' + n + ' le falta la foto ' + (!p.fp ? 'del producto' : 'del lote') + '.'); }
      var b = Z.querySelector('#tnvEnv'); b.disabled = true; b.textContent = 'Enviando…';
      var r = await sb.rpc('sac_reportar', { p_descripcion:S.texto.trim() || null, p_punto_id:null, p_origen:origen,
        p_productos:S.prods.map(function (q) { return { producto_id:q.ref.id, cantidad:numDe(q.cantidad), lote:q.sl ? '' : q.lote.trim(), sin_lote:q.sl, motivo:q.motivo.trim(), foto_producto:q.fp, foto_lote:q.sl ? '' : q.fl }; }) });
      if (r.error) { b.disabled = false; b.textContent = 'Enviar novedad'; aviso(r.error.message || 'No se pudo enviar la novedad.', 'mal'); return; }
      S.ultima = (r.data && r.data.numero) || ''; S.abierto = false; S.texto = ''; S.prods = []; pintar();
      aviso('Novedad enviada. Servicio al cliente la recibe como ticket N.º ' + S.ultima + '.', 'ok'); cargar();
    }
    async function cargar() { var r = await sb.rpc('sac_mis_reportes'); if (!r.error && Array.isArray(r.data)) S.lista = r.data; pintarMias(); }
    function pintarMias() {
      if (!S.lista.length) { L.hidden = true; return; } L.hidden = false;
      var l = S.todas ? S.lista : S.lista.slice(0, 5);
      L.innerHTML = '<h2 style="font-size:17px">Mis novedades reportadas</h2>' + l.map(function (n) { var e = EST[n.estado] || [n.estado, ''], ps = n.productos || [];
        return '<article><div class="l1"><b>N.º ' + esc(n.numero) + '</b><span class="chp ' + e[1] + '">' + esc(e[0]) + '</span></div><small>' + esc(fMom(n.creado_en)) + '</small>'
          + ps.slice(0, 3).map(function (x) { return '<div class="pl">' + (x.cantidad != null ? esc(x.cantidad) + ' × ' : '') + esc(x.referencia || 'Producto') + (x.lote ? ' · Lote ' + esc(x.lote) : x.sin_lote ? ' · Sin lote' : '') + (x.motivo ? ' · ' + esc(x.motivo) : '') + '</div>'; }).join('')
          + (ps.length > 3 ? '<div class="pl">y ' + (ps.length - 3) + ' más</div>' : '') + (n.descripcion ? '<div class="pl"><small>' + esc(n.descripcion) + '</small></div>' : '') + '</article>'; }).join('')
        + (!S.todas && S.lista.length > 5 ? '<button type="button" class="mas" id="tnvTodas">Ver todas</button>' : '');
      var m = L.querySelector('#tnvTodas'); if (m) m.onclick = function () { S.todas = true; pintarMias(); };
    }

    // ---- Cámara: solo foto en el momento, sin marca y en la resolución de la cámara (para que el lote se lea bien) ----
    var C = { stream:null, blob:null, url:'', ruta:'', rutaBlob:null, subida:false, ocupado:false, i:0, k:'' };
    function cam() {
      var c = document.getElementById('tnvCam'); if (c) return c;
      c = document.createElement('div'); c.id = 'tnvCam'; c.hidden = true; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true');
      c.innerHTML = '<div class="top"><div><b id="tnvCamT"></b><small id="tnvCamS"></small></div><button class="x" type="button" id="tnvCamX" aria-label="Cerrar cámara">✕</button></div>'
        + '<div class="zona"><video id="tnvCamV" playsinline autoplay muted></video><img id="tnvCamP" alt="Foto tomada" hidden><div class="msg" id="tnvCamM" hidden></div><div class="est" id="tnvCamE" hidden role="status"></div></div>'
        + '<div class="pie" id="tnvPieT"><button class="disp" type="button" id="tnvCamD" aria-label="Tomar foto" disabled></button></div>'
        + '<div class="pie" id="tnvPieU" hidden><button class="b rep" type="button" id="tnvCamR">Repetir</button><button class="b usar" type="button" id="tnvCamU">✓ Usar esta foto</button></div>';
      document.body.appendChild(c);
      c.querySelector('#tnvCamX').onclick = cerrar; c.querySelector('#tnvCamD').onclick = disparar;
      c.querySelector('#tnvCamR').onclick = function () { if (C.ocupado) return; vistaTomar(); encender(); };
      c.querySelector('#tnvCamU').onclick = usar;
      return c;
    }
    var $c = function (id) { return document.getElementById(id); };
    function apagar() { if (C.stream) { C.stream.getTracks().forEach(function (t) { t.stop(); }); C.stream = null; } var v = $c('tnvCamV'); if (v) v.srcObject = null; var d = $c('tnvCamD'); if (d) d.disabled = true; }
    function vistaTomar() { $c('tnvCamP').hidden = true; $c('tnvCamV').hidden = false; $c('tnvPieU').hidden = true; $c('tnvPieT').hidden = false; $c('tnvCamE').hidden = true; if (C.url) { URL.revokeObjectURL(C.url); C.url = ''; } C.blob = null; }
    async function encender() {
      apagar(); $c('tnvCamM').hidden = true;
      try { C.stream = await navigator.mediaDevices.getUserMedia({ audio:false, video:{ facingMode:{ ideal:'environment' }, width:{ ideal:1920 }, height:{ ideal:1080 } } });
        var v = $c('tnvCamV'); v.srcObject = C.stream; await v.play().catch(function () {}); $c('tnvCamD').disabled = false; }
      catch (e) { var n = e && e.name, m = $c('tnvCamM'); m.hidden = false; $c('tnvCamV').hidden = true;
        m.innerHTML = n === 'NotAllowedError' || n === 'SecurityError' ? '<div><b>Permite el uso de la cámara</b><br>En el navegador toca el candado junto a la dirección, elige Permisos → Cámara → Permitir y vuelve a intentar.</div>'
          : n === 'NotFoundError' || n === 'OverconstrainedError' ? '<div><b>No se encontró una cámara</b><br>Abre esta página desde un celular o un equipo con cámara.</div>'
          : '<div><b>No se pudo abrir la cámara</b><br>Cierra otras apps que la estén usando y vuelve a intentar.</div>'; }
    }
    function cerrar() { if (C.ocupado) return; apagar(); vistaTomar(); $c('tnvCam').hidden = true; document.body.style.overflow = ''; }
    async function tomarFoto(i, k) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { aviso('Este navegador no permite usar la cámara. Abre la página en Chrome o Safari.', 'mal'); return; }
      var p = S.prods[i]; if (!p) return; cam(); C.i = i; C.k = k; C.blob = null;
      $c('tnvCamT').textContent = 'Foto del ' + (k === 'fp' ? 'producto' : 'lote'); $c('tnvCamS').textContent = p.ref ? p.ref.nombre : 'Producto ' + (i + 1);
      $c('tnvCam').hidden = false; document.body.style.overflow = 'hidden'; vistaTomar(); await encender();
    }
    async function disparar() {
      var v = $c('tnvCamV'); if (!v.videoWidth) return;
      var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
      C.blob = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', .92); });
      if (!C.blob) { aviso('No se pudo tomar la foto. Intenta de nuevo.', 'mal'); return; }
      C.url = URL.createObjectURL(C.blob); $c('tnvCamP').src = C.url; $c('tnvCamP').hidden = false; $c('tnvCamV').hidden = true; apagar();
      $c('tnvPieT').hidden = true; $c('tnvPieU').hidden = false;
    }
    async function usar() {
      if (C.ocupado || !C.blob) return; C.ocupado = true; $c('tnvCamU').disabled = $c('tnvCamR').disabled = true;
      var e = $c('tnvCamE'); e.className = 'est'; e.hidden = false; e.textContent = 'Guardando la foto…';
      try {
        if (!C.ruta || C.rutaBlob !== C.blob) { C.ruta = uid + '/' + ymd(Date.now()) + '/nov-' + (C.k === 'fp' ? 'producto' : 'lote') + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'; C.rutaBlob = C.blob; C.subida = false; }
        if (!C.subida) { var up = await sb.storage.from('novedades').upload(C.ruta, C.blob, { contentType:'image/jpeg', cacheControl:'31536000' });
          if (up.error && !/exists|duplicate/i.test(up.error.message || '')) throw up.error; C.subida = true; }
        var p = S.prods[C.i], vieja = p && p[C.k];
        if (p) { p[C.k] = C.ruta; if (vieja && vieja !== C.ruta) borrarFotos([vieja]); }
        S.urls[C.ruta] = C.url; C.url = ''; C.ruta = ''; C.ocupado = false; cerrar(); pintar();
        var cc = Z.querySelector('#tnvP' + C.i); if (cc) cc.scrollIntoView({ block:'nearest' });
      } catch (err) { e.className = 'est mal'; e.textContent = ((err && err.message) || 'No se pudo guardar la foto.') + ' Toca «Usar esta foto» para reintentar.'; }
      finally { C.ocupado = false; $c('tnvCamU').disabled = $c('tnvCamR').disabled = false; }
    }

    pintar(); cargar();
    sb.rpc('sac_referencias').then(function (r) { if (!r.error && Array.isArray(r.data)) { S.refs = r.data.filter(function (x) { return x.activo; }); if (S.abierto) S.prods.forEach(function (p, i) { if (!p.ref) resultados(i); }); } });
  }
  window.TribuNovedad = { montar:montar };
})();
