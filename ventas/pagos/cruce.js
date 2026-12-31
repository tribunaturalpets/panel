/* Validación de pagos: piezas compartidas entre la página de pagos y la página de cada comprobante.
   - Comparación columna por columna entre lo que registró el asesor y el aviso del banco.
   - Ventana «No se pudo cruzar»: revisar o corregir los datos y adjuntar (o pegar) la imagen del comprobante.
     Si el banco se valida con voucher (Redeban: datáfono, sin avisos), pide además el número de recibo y el pago queda validado.
   - Ventana «Revisa el cruce»: el pago se validó con un aviso del banco; el asesor confirma o dice que no es suyo. */
(function () {
  'use strict';
  var BANCOS = ['Bancolombia', 'Mercado Pago', 'Davivienda', 'Wompi', 'Bold', 'Addi', 'Rappi', 'Banco de Bogotá', 'Redeban', 'Caja Social'];
  var AUTO = { 'Bancolombia': 1, 'Mercado Pago': 1, 'Wompi': 1, 'Addi': 1 };
  var FUENTE = { bancolombia: 'Bancolombia', wompi: 'Wompi', addi: 'Addi', mercadopago: 'Mercado Pago' };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  var pesos = function (n) { return n == null || n === '' ? '' : '$ ' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 2 }); };
  var fHora = function (t) { return t ? new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(t)) : ''; };
  var fDia = function (t) { return t ? new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(t)) : ''; };
  var diaCO = function (t) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date(t)); };
  var hoyCO = function () { return diaCO(Date.now()); };
  var fPago = function (x) { return x.sin_hora ? fDia(x.fecha_pago) : fHora(x.fecha_pago); };
  var errMsg = function (e) { var m = String(e && e.message || e || ''); if (/row-level security|permission denied|42501/i.test(m)) return 'Tu usuario no tiene permiso para hacer esto.'; if (/Failed to fetch|NetworkError/i.test(m)) return 'No hay conexión. Revisa el internet e intenta de nuevo.'; return m; };
  var enlace = function (id) { return 'https://app.tribunaturalpets.com/ventas/pagos/comprobante/?c=' + id; };
  // Bancos que se validan con el voucher del datáfono (los define la base: app_config «pagos_bancos_voucher»)
  var VOU = null;
  function cfg(sb) {
    if (VOU) return Promise.resolve(VOU);
    return sb.rpc('pag_config').then(function (r) { VOU = (r && r.data && r.data.voucher) || ['Redeban']; SOLO = (r && r.data && r.data.solo_auto) || ['Mercado Pago']; return VOU; }, function () { VOU = ['Redeban']; return VOU; });
  }
  var ESTN = { pendiente: 'En espera', validado: 'Validado', rechazado: 'Rechazado' };
  // Bancos que solo se validan con su aviso: si no aparece, la app los rechaza sola (app_config «pagos_bancos_solo_auto»)
  var SOLO = null;
  var soloAuto = function (b) { return (SOLO || ['Mercado Pago']).some(function (x) { return norm(x) === norm(String(b || '').trim()); }); };
  var esVou = function (b) { return (VOU || ['Redeban']).some(function (x) { return norm(x) === norm(String(b || '').trim()); }); };

  var css = document.createElement('style');
  css.textContent = '.pxc{width:100%;border-collapse:separate;border-spacing:0;font-size:14px;margin:6px 0}.pxc th{background:#F3F5EF;color:#4A4848;font-size:12px;font-weight:700;padding:8px;text-align:left;border-bottom:1px solid #E3E6DD}'
    + '.pxc td{padding:9px 8px;border-bottom:1px solid #EEF0EA;vertical-align:top}.pxc td:first-child{font-weight:600;color:#4A4848;white-space:nowrap}.pxc tr.ok td{background:#F3FAEE}.pxc tr.no td{background:#FEF3F2}'
    + '.pxml{display:inline-block;background:#FFF159;color:#2D3277;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:800;margin-left:4px;vertical-align:middle}.pxk{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:99px;font-weight:700;font-size:13px}.pxk.ok{background:#DDF3D3;color:#24600F}.pxk.no{background:#FEE4E2;color:#B42318}.pxk.na{background:#EEF0EA;color:#676565}'
    + '.pxd{border:0;border-radius:18px;padding:0;width:min(720px,96vw);max-height:92vh;box-shadow:0 20px 60px rgba(0,0,0,.25)}.pxd::backdrop{background:rgba(20,24,20,.45)}'
    + '.pxd form,.pxd .pxb{padding:20px 22px;display:grid;gap:12px}.pxd h3{margin:0;font-size:19px;color:var(--azul,#106E20)}.pxd p{margin:0}.pxn{color:#676565;font-size:14px}'
    + '.pxav{background:#FFF6DC;border:1px solid #F3DE9E;color:#6B4A00;border-radius:12px;padding:10px 14px;font-size:14px}.pxav.ok{background:#F3FAEE;border-color:#CFE8C0;color:#24600F}'
    + '.pxg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pxg label{display:grid;gap:4px;font-size:13px;font-weight:600;color:#676565}.pxg label.full{grid-column:1/-1}'
    + '.pxg input,.pxg select,.pxg textarea{font:inherit;font-size:15px;padding:9px 10px;border:1px solid #D5D9CF;border-radius:10px;background:#fff;color:#26292D;box-sizing:border-box;width:100%}.pxg textarea{min-height:56px;resize:vertical}'
    + '@media (max-width:560px){.pxg{grid-template-columns:minmax(0,1fr)}}'
    + '.pxdrop{border:2px dashed #C9D3BD;border-radius:14px;padding:16px;text-align:center;color:#676565;background:#FAFBF7;cursor:pointer;display:grid;gap:6px;place-items:center;min-height:120px}.pxdrop.on{border-color:var(--azul,#106E20);background:#EEF7E8}'
    + '.pxdrop img{max-width:100%;max-height:260px;border-radius:10px}.pxdrop b{color:#26292D}.pxerr{color:#B42318;font-size:14px;min-height:0}'
    + '.pxacc{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.pxacc button{font:inherit;font-size:15px;font-weight:600;border-radius:10px;padding:10px 16px;border:1px solid #D5D9CF;background:#fff;color:#26292D;cursor:pointer}'
    // La ventana nunca se sale de la pantalla: la tabla se ajusta al ancho y los textos largos (referencias, nombres) se parten
    + '.pxd{max-width:calc(100vw - 16px);overflow-x:hidden;box-sizing:border-box}.pxd form,.pxd .pxb{min-width:0}.pxd form>*,.pxd .pxb>*{min-width:0;max-width:100%}'
    + '.pxc{table-layout:fixed}.pxc th:nth-child(1){width:24%}.pxc th:nth-child(4){width:74px}.pxc td,.pxc th{overflow-wrap:anywhere;word-break:break-word}.pxc td:first-child{white-space:normal;overflow-wrap:normal;word-break:normal}'
    + '@media (max-width:560px){.pxd form,.pxd .pxb{padding:16px 14px}.pxc{font-size:13px}.pxc td,.pxc th{padding:7px 5px}.pxc td:first-child{white-space:normal}.pxc th:nth-child(4){width:44px;font-size:0}.pxc th:nth-child(4)::after{content:"¿=?";font-size:11px}.pxacc button{flex:1 1 auto}}'
    + '.pxav.mal{background:#FEF3F2;border-color:#F3B8B2;color:#B42318}.pxig{margin:6px 0 2px;padding-left:18px;display:grid;gap:3px}.pxig a{color:inherit;font-weight:700}'
    + '.pxchk{display:flex;gap:8px;align-items:center;font-weight:700;margin-top:8px;cursor:pointer}.pxchk input{width:18px;height:18px;margin:0;flex:none}'
    + '.pxrec input{font-size:20px !important;letter-spacing:.18em;font-variant-numeric:tabular-nums;font-weight:700}.pxrec small{font-weight:400}'
    + '.pxacc button.pri{background:var(--azul,#106E20);border-color:var(--azul,#106E20);color:#fff}.pxacc button.mal{color:#B42318;border-color:#F3B8B2}.pxacc button:disabled{opacity:.6;cursor:wait}.pxacc .izq{margin-right:auto}';
  document.head.appendChild(css);

  // ---------- Comparación columna por columna ----------
  function palabras(t) { return norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 3 && ['del', 'los', 'las', 'sas', 'ltda'].indexOf(w) < 0; }); }
  function comparar(c, a) {
    var fil = [];
    var dv = Math.abs(Number(c.valor) - Number(a.valor));
    fil.push(['Valor', pesos(c.valor), pesos(a.valor), dv < 1 ? 'ok' : 'no']);
    var mismoDia = diaCO(c.fecha_pago) === diaCO(a.fecha), min = Math.abs(new Date(a.fecha) - new Date(c.fecha_pago)) / 60000;
    var okF = c.sin_hora ? mismoDia || (new Date(a.fecha) > new Date(c.fecha_pago) && min < 26 * 60) : min <= 20;
    fil.push(['Fecha del pago', fPago(c), fHora(a.fecha), okF ? 'ok' : 'no']);
    var fb = FUENTE[a.fuente] || a.fuente || '';
    fil.push(['Banco o plataforma', esc(c.banco), esc(fb) + (a.ml ? ' <span class="pxml">Mercado Libre</span>' : ''), norm(c.banco) === norm(fb) ? 'ok' : 'no']);
    if (a.partes && a.partes.length > 1) fil.push(['Pagos que suman el valor', '—', a.partes.map(function (p) { return '<b>' + pesos(p.valor) + '</b>' + (p.orden ? ' · orden ' + esc(p.orden) : '') + (p.texto ? '<br><small>' + esc(p.texto) + '</small>' : ''); }).join('<br>'), 'ok']);
    else if (a.ml && a.texto) fil.push(['Producto (Mercado Libre)', '—', esc(a.texto) + (a.referencia ? '<br><small>Orden ' + esc(a.referencia) + '</small>' : ''), 'na']);
    var cli = [c.cliente_nombre, c.cliente_doc || c.cliente].filter(Boolean).join(' · ');
    var pw = palabras(a.pagador), cw = palabras(c.cliente_nombre), docOk = a.pagador && (c.cliente_doc || c.cliente) && String(a.pagador).replace(/\D/g, '').indexOf(String(c.cliente_doc || c.cliente)) >= 0;
    var okC = !a.pagador ? 'na' : docOk || cw.some(function (w) { return pw.indexOf(w) >= 0; }) ? 'ok' : cw.length ? 'no' : 'na';
    fil.push(['Cliente / quien pagó', esc(cli) || '—', esc(a.pagador || '') || (a.ml ? '<small>Mercado Libre no envía el nombre del comprador</small>' : '<small>El aviso no trae el nombre</small>'), okC]);
    if (a.medio) fil.push(['Medio', '—', esc(a.medio), 'na']);
    if (a.cuenta) fil.push(['Cuenta que recibió', '—', esc(a.cuenta), 'na']);
    if (a.referencia && !a.ml) fil.push(['Referencia', '—', esc(a.referencia), 'na']);
    return fil;
  }
  function tablaCruce(c, a, t1, t2) {
    var f = comparar(c, a), ic = { ok: '✓', no: '✗', na: '—' }, tt = { ok: 'Coincide', no: 'No coincide', na: 'No se compara' };
    return '<table class="pxc"><thead><tr><th>Dato</th><th>' + (t1 || 'Lo que registró el asesor') + '</th><th>' + (t2 || 'Aviso del banco') + '</th><th title="¿Coincide?">¿Coincide?</th></tr></thead><tbody>'
      + f.map(function (r) { return '<tr class="' + (r[3] === 'na' ? '' : r[3]) + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><span class="pxk ' + r[3] + '" title="' + tt[r[3]] + '">' + ic[r[3]] + '</span></td></tr>'; }).join('')
      + '</tbody></table>';
  }

  // ---------- Imagen del comprobante: reducir (fotos grandes) y subir ----------
  function reducir(file) {
    return new Promise(function (ok) {
      if (!/^image\//.test(file.type) || file.type === 'image/gif') { ok(file); return; }
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () { var mx = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, mx / Math.max(w, h));
        if (k === 1 && file.size < 1.5e6) { URL.revokeObjectURL(u); ok(file); return; }
        var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob(function (b) { URL.revokeObjectURL(u); ok(b ? new File([b], 'comprobante.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.85); };
      img.onerror = function () { URL.revokeObjectURL(u); ok(file); };
      img.src = u;
    });
  }
  function subir(sb, uid, id, file) {
    return reducir(file).then(function (f) {
      if (f.size > 8e6) throw new Error('El archivo pesa más de 8 MB. Toma una captura de pantalla del comprobante.');
      var ext = f.type === 'application/pdf' ? 'pdf' : f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg';
      var path = 'pagos/' + uid + '/' + id + '-' + Date.now() + '.' + ext;
      return sb.storage.from('comprobantes').upload(path, f, { contentType: f.type || 'image/jpeg', upsert: false }).then(function (r) { if (r.error) throw r.error; return path; });
    });
  }

  function dialogo(html) {
    var d = document.createElement('dialog'); d.className = 'pxd'; d.innerHTML = html; document.body.appendChild(d);
    d.addEventListener('close', function () { setTimeout(function () { d.remove(); }, 50); });
    d.showModal(); return d;
  }

  /* No se pudo cruzar: revisar (o corregir) los datos y adjuntar la imagen. Resuelve con el comprobante actualizado, o null si lo deja para después. */
  function adjuntar(sb, uid, c) {
    return cfg(sb).then(function () { return new Promise(function (resolver) {
      var archivo = null, listo = false;
      var fecha = diaCO(c.fecha_pago);
      var d = dialogo('<form novalidate><h3 class="pxt"></h3>'
        + '<div class="pxav pxi"></div>'
        + '<div class="pxg">'
        + '<label>Banco o medio de pago<select name="banco">' + BANCOS.map(function (b) { return '<option' + (b === c.banco ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + (BANCOS.indexOf(c.banco) < 0 ? '<option selected>' + esc(c.banco) + '</option>' : '') + '</select></label>'
        + '<label>Fecha del pago<input type="date" name="fecha" value="' + fecha + '" max="' + hoyCO() + '"></label>'
        + '<label>Valor pagado<input name="valor" inputmode="numeric" value="' + esc(pesos(c.valor)) + '"></label>'
        + '<label>Cédula o NIT del cliente<input name="cliente" inputmode="numeric" value="' + esc(c.cliente_doc || c.cliente || '') + '"></label>'
        + '<label class="full pxrec">Número de recibo <small>(los 6 dígitos que dice «RECIBO» en el voucher)</small><input name="recibo" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000"></label>'
        + '<label class="full">Nota <small>(opcional)</small><textarea name="nota">' + esc(c.nota || '') + '</textarea></label></div>'
        + '<div><div class="pxn pxil" style="font-weight:600;margin-bottom:6px">Imagen del comprobante</div>'
        + '<label class="pxdrop" tabindex="0"><input type="file" accept="image/*,application/pdf" hidden><span class="pxdi"><b>Toca para elegir la imagen</b><br>o pégala aquí con Ctrl + V (en el celular: mantén presionado y «Pegar»)</span></label></div>'
        + '<div class="pxerr" role="alert"></div>'
        + '<div class="pxacc"><button type="button" class="izq" data-x="luego">Hacerlo después</button><button type="submit" class="pri"></button></div></form>');
      var f = d.querySelector('form'), drop = d.querySelector('.pxdrop'), inp = drop.querySelector('input'), err = d.querySelector('.pxerr'), btn = f.querySelector('button[type=submit]');
      // Con voucher (Redeban): imagen + número de recibo y el pago queda validado. Si no: la imagen va a Contabilidad.
      var vou = false, txtBtn = '';
      var modo = function () {
        var b = f.elements.banco.value; vou = esVou(b);
        d.querySelector('.pxt').textContent = vou ? 'Adjunta el voucher del datáfono' : 'No encontramos el aviso del banco';
        d.querySelector('.pxi').innerHTML = vou ? esc(b) + ' no envía avisos a la app. Con la imagen del voucher y su número de recibo, <b>el pago queda validado</b>.'
          : 'Como no se pudo cruzar con un aviso del banco, <b>Contabilidad revisará este pago</b>. Revisa que los datos estén bien y adjunta la imagen del comprobante.';
        d.querySelector('.pxi').classList.toggle('ok', vou);
        d.querySelector('.pxrec').style.display = vou ? '' : 'none';
        d.querySelector('.pxil').textContent = vou ? 'Imagen del voucher' : 'Imagen del comprobante';
        txtBtn = vou ? 'Validar pago' : 'Enviar a Contabilidad'; btn.textContent = txtBtn;
      };
      modo(); f.elements.banco.addEventListener('change', modo);
      var rec = f.elements.recibo; rec.addEventListener('input', function () { var v = rec.value.replace(/\D/g, '').slice(0, 6); if (v !== rec.value) rec.value = v; });
      var ponArchivo = function (file) {
        if (!file) return; if (!/^image\/|application\/pdf/.test(file.type)) { err.textContent = 'El comprobante debe ser una imagen o un PDF.'; return; }
        archivo = file; err.textContent = '';
        drop.querySelector('.pxdi').innerHTML = /^image\//.test(file.type) ? '<img alt="Comprobante">' + '<span>Toca para cambiarla</span>' : '<b>📄 ' + esc(file.name || 'PDF') + '</b><span>Toca para cambiarlo</span>';
        var im = drop.querySelector('img'); if (im) im.src = URL.createObjectURL(file); drop.classList.add('on'); };
      inp.addEventListener('change', function () { ponArchivo(inp.files[0]); });
      d.addEventListener('paste', function (e) { var it = [].slice.call((e.clipboardData || {}).items || []).find(function (x) { return x.kind === 'file'; }); if (it) { e.preventDefault(); ponArchivo(it.getAsFile()); } });
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('on'); });
      drop.addEventListener('drop', function (e) { e.preventDefault(); ponArchivo(e.dataTransfer.files[0]); });
      var valor = f.elements.valor; valor.addEventListener('input', function () { var n = valor.value.replace(/\D/g, ''); valor.value = n ? '$ ' + Number(n).toLocaleString('es-CO') : ''; });
      f.elements.cliente.addEventListener('input', function () { var v = f.elements.cliente.value.replace(/\D/g, ''); if (v !== f.elements.cliente.value) f.elements.cliente.value = v; });
      d.querySelector('[data-x=luego]').onclick = function () { listo = true; d.close(); resolver(null); };
      d.addEventListener('close', function () { if (!listo) resolver(null); });
      f.addEventListener('submit', function (ev) {
        ev.preventDefault(); err.textContent = '';
        var b = f.elements.banco.value, fe = f.elements.fecha.value, v = Number(valor.value.replace(/\D/g, '')), cl = f.elements.cliente.value, no = f.elements.nota.value.trim();
        if (!fe || !v || cl.length < 5) { err.textContent = 'Revisa la fecha, el valor y la cédula o NIT del cliente.'; return; }
        var nr = rec.value.replace(/\D/g, '');
        if (vou && nr.length !== 6) { err.textContent = 'Escribe el número de recibo del voucher: son 6 dígitos.'; rec.focus(); return; }
        if (!archivo) { err.textContent = vou ? 'Adjunta o pega la imagen del voucher.' : 'Adjunta o pega la imagen del comprobante.'; return; }
        var cambio = b !== c.banco || fe !== fecha || v !== Number(c.valor) || cl !== String(c.cliente_doc || c.cliente || '') || no !== (c.nota || '');
        btn.disabled = true; btn.textContent = vou ? 'Validando…' : 'Enviando…';
        var paso = cambio ? sb.rpc('pag_corregir', { p_id: c.id, p_banco: b, p_fecha: fe + 'T12:00:00-05:00', p_valor: v, p_cliente: cl, p_nota: no, p_sin_hora: true }).then(function (r) { if (r.error) throw r.error; return r.data; }) : Promise.resolve(c);
        paso.then(function (c2) {
          if (c2.estado !== 'pendiente') { listo = true; d.close(); resolver(c2); return null; }   // con los datos corregidos sí se cruzó
          return subir(sb, uid, c.id, archivo).then(function (path) {
              return esVou(c2.banco) ? sb.rpc('pag_voucher', { p_id: c.id, p_archivo: path, p_recibo: nr }) : sb.rpc('pag_adjuntar', { p_id: c.id, p_archivo: path }); })
            .then(function (r) { if (r.error) throw r.error; listo = true; d.close(); resolver(r.data); });
        }).catch(function (e) { btn.disabled = false; btn.textContent = txtBtn; err.textContent = errMsg(e); });
      });
    }); });
  }

  /* El pago se cruzó con un aviso del banco y quedó validado: el asesor revisa la comparación y confirma (o dice que no es su pago). */
  function revisarCruce(sb, ficha) {
    return new Promise(function (resolver) {
      var listo = false, a = ficha.aviso;
      var d = dialogo('<div class="pxb"><h3>✓ Pago validado con el aviso del banco</h3>'
        + '<div class="pxav ok">Encontramos el aviso de ' + esc(FUENTE[a.fuente] || ficha.banco) + ' que coincide con tu pago y quedó <b>validado automáticamente</b>. Compara dato por dato y confirma que es el pago de tu cliente.</div>'
        + tablaCruce(ficha, a, 'Lo que registraste')
        + '<div class="pxerr" role="alert"></div>'
        + '<div class="pxacc"><button type="button" class="mal izq" data-x="no">No es mi pago</button><button type="button" data-x="luego">Revisar después</button><button type="button" class="pri" data-x="si">Sí, es mi pago</button></div></div>');
      var err = d.querySelector('.pxerr');
      var resp = function (ok) {
        var bs = d.querySelectorAll('button'); [].forEach.call(bs, function (b) { b.disabled = true; });
        sb.rpc('pag_revisar_cruce', { p_id: ficha.id, p_ok: ok }).then(function (r) {
          if (r.error) throw r.error; listo = true; d.close(); resolver(r.data);
        }).catch(function (e) { [].forEach.call(bs, function (b) { b.disabled = false; }); err.textContent = errMsg(e); });
      };
      d.querySelector('[data-x=si]').onclick = function () { resp(true); };
      d.querySelector('[data-x=no]').onclick = function () { if (confirm('¿Seguro que este aviso del banco no es el pago de tu cliente? El pago volverá a quedar en espera.')) resp(false); };
      d.querySelector('[data-x=luego]').onclick = function () { listo = true; d.close(); resolver(null); };
      d.addEventListener('close', function () { if (!listo) resolver(null); });
    });
  }

  // ---------- Pagos iguales (mismo banco, valor y día de pago) ----------
  /* Al registrar: ya hay pagos iguales ese día. Resuelve true si el asesor confirma que es otro pago. */
  function confirmarIgual(lista, dat) {
    return new Promise(function (resolver) {
      var mismo = lista.some(function (x) { return x.mismo_cliente; }), listo = false;
      var d = dialogo('<div class="pxb"><h3>Ya hay un pago igual ese día</h3>'
        + '<p class="pxn">' + esc(pesos(dat.valor)) + ' · ' + esc(dat.banco) + ' · ' + esc(fDia(dat.fecha + 'T12:00:00-05:00')) + '</p>'
        + '<ul class="pxig">' + lista.map(function (x) { return '<li><b>N.° ' + x.id + '</b> · ' + esc(ESTN[x.estado] || x.estado) + ' · registrado por ' + esc(x.es_mio ? 'ti' : (x.asesor || 'otro asesor')) + (x.mismo_cliente ? ' · <b>mismo cliente</b>' : '') + '</li>'; }).join('') + '</ul>'
        + '<div class="pxav">Si es el mismo pago, no lo registres otra vez.' + (mismo ? ' Si es otro pago del mismo cliente, <b>no se validará solo</b>: lo revisará Contabilidad.' : '') + '</div>'
        + '<div class="pxacc"><button type="button" class="izq" data-x="no">No, no lo registro</button><button type="button" class="pri" data-x="si">Sí, es otro pago</button></div></div>');
      d.querySelector('[data-x=no]').onclick = function () { listo = true; d.close(); resolver(false); };
      d.querySelector('[data-x=si]').onclick = function () { listo = true; d.close(); resolver(true); };
      d.addEventListener('close', function () { if (!listo) resolver(false); });
    });
  }
  /* Antes de validar a mano (Contabilidad): avisos del banco de ese día ya usados en otro pago, y pagos iguales ya validados.
     bloqueo: no se puede validar sin aviso; pide: hay que confirmar que son pagos distintos (casilla name="distinto"). */
  function iguales(sb, id) {
    return sb.rpc('pag_iguales', { p_id: id }).then(function (r) {
      if (r.error) throw r.error;
      var j = r.data || {}, us = j.avisos_usados || [], ig = j.iguales || [], bloqueo = us.length > 0 && !j.avisos_libres, h = '';
      if (bloqueo) h = '<div class="pxav mal">⛔ <b>El aviso del banco de ese día y valor ya se usó</b> en ' + us.map(function (a) { return 'el pago <a href="' + enlace(a.comprobante) + '" target="_blank" rel="noopener">N.° ' + a.comprobante + '</a> (' + esc(a.asesor || 'otro asesor') + (a.cliente ? ' · ' + esc(a.cliente) : '') + ')'; }).join(', ')
        + '. Si es el mismo pago, recházalo; si es otro, espera su aviso: se valida solo.</div>';
      else if (ig.length) h = '<div class="pxav">⚠️ <b>Ya hay ' + (ig.length === 1 ? 'un pago igual validado' : ig.length + ' pagos iguales validados') + ' ese día</b> (mismo banco y valor):<ul class="pxig">'
        + ig.map(function (x) { return '<li><a href="' + enlace(x.id) + '" target="_blank" rel="noopener">N.° ' + x.id + '</a> · ' + esc(x.cliente || '') + (x.mismo_cliente ? ' · <b>mismo cliente</b>' : '') + ' · registró ' + esc(x.asesor || '') + ' · ' + (x.forma === 'auto' ? 'validado con el aviso del banco' : x.forma === 'voucher' ? 'validado con voucher' : 'validó ' + esc(x.validador || 'Contabilidad')) + '</li>'; }).join('')
        + '</ul><label class="pxchk"><input type="checkbox" name="distinto"> Revisé en el banco: son pagos distintos</label></div>';
      return { html: h, bloqueo: bloqueo, pide: !bloqueo && ig.length > 0 };
    });
  }

  window.PagCruce = { confirmarIgual: confirmarIgual, iguales: iguales, BANCOS: BANCOS, AUTO: AUTO, FUENTE: FUENTE, cfg: cfg, esVou: esVou, soloAuto: soloAuto, comparar: comparar, tablaCruce: tablaCruce, subir: subir, adjuntar: adjuntar, revisarCruce: revisarCruce, enlace: enlace, esc: esc, pesos: pesos, fHora: fHora, fPago: fPago, errMsg: errMsg };
})();
