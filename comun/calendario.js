/* Calendario grande para los campos de fecha (input type="date").
   Reemplaza el selector del navegador: al tocar el campo se abre un calendario con días grandes,
   flechas de mes, salto rápido a otro mes o año, y botones Hoy / Ayer / Borrar.
   El campo sigue siendo type="date": se puede escribir la fecha y los eventos input/change se disparan igual.
   Para dejar un campo con el selector del navegador, póngale data-nativo. */
(function () {
  if (window.__tbCal) return; window.__tbCal = true;
  const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const SEM = ['Lu','Ma','Mi','Ju','Vi','Sá','Do'];
  const SEML = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  const css = `
  input[type=date]:not([data-nativo]){cursor:pointer;padding-right:28px!important;min-width:8.6em;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23676565' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4.5' width='18' height='16' rx='2.5'/%3E%3Cpath d='M3 9.5h18M8 2.5v4M16 2.5v4'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 7px center!important;background-size:16px!important}
  input[type=date]:not([data-nativo])::-webkit-calendar-picker-indicator{display:none}
  .tbcal{position:fixed;z-index:9999;width:340px;max-width:calc(100vw - 16px);background:#fff;border:1px solid var(--borde,#e3e3e3);border-radius:16px;box-shadow:0 18px 48px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.08);padding:14px 14px 12px;font-family:inherit;color:var(--texto,#313030);user-select:none;animation:tbcalIn .14s ease-out}
  @keyframes tbcalIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
  .tbcal .tc-h{display:flex;align-items:center;gap:6px;margin-bottom:10px}
  .tbcal .tc-t{flex:1;font:inherit;font-size:17px;font-weight:700;text-transform:capitalize;background:none;border:0;border-radius:10px;padding:8px 10px;text-align:left;cursor:pointer;color:var(--azul,#1d4f8c)}
  .tbcal .tc-t:hover{background:var(--azulf,#eef4fb)}
  .tbcal .tc-t::after{content:'';display:inline-block;margin-left:8px;border:5px solid transparent;border-top-color:currentColor;transform:translateY(2px)}
  .tbcal .tc-n{width:40px;height:40px;border-radius:12px;border:1px solid var(--borde,#e3e3e3);background:#fff;cursor:pointer;font-size:20px;line-height:1;color:var(--texto,#313030);display:grid;place-items:center}
  .tbcal .tc-n:hover{background:var(--azulf,#eef4fb)}
  .tbcal .tc-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
  .tbcal .tc-w{font-size:12.5px;font-weight:700;color:var(--gris,#676565);text-align:center;padding:4px 0 6px;letter-spacing:.03em}
  .tbcal .tc-d{height:42px;border:0;border-radius:12px;background:none;font:inherit;font-size:16px;font-weight:500;cursor:pointer;color:var(--texto,#313030);position:relative}
  .tbcal .tc-d:hover{background:var(--azulf,#eef4fb)}
  .tbcal .tc-d.otro{color:#b3b0aa;font-weight:400}
  .tbcal .tc-d.hoy{box-shadow:inset 0 0 0 2px var(--verde,#F2C200);font-weight:700}
  .tbcal .tc-d.sel{background:var(--azul,#1d4f8c);color:#fff;font-weight:700;box-shadow:none}
  .tbcal .tc-d:disabled{color:#d4d2cd;cursor:not-allowed;background:none}
  .tbcal .tc-d:focus-visible,.tbcal .tc-m:focus-visible,.tbcal button:focus-visible{outline:2px solid var(--azul2,#163d6c);outline-offset:1px}
  .tbcal .tc-ms{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px 0}
  .tbcal .tc-m{height:52px;border:1px solid var(--borde,#e3e3e3);border-radius:12px;background:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;text-transform:capitalize;color:var(--texto,#313030)}
  .tbcal .tc-m:hover{background:var(--azulf,#eef4fb)}
  .tbcal .tc-m.sel{background:var(--azul,#1d4f8c);border-color:var(--azul,#1d4f8c);color:#fff}
  .tbcal .tc-m.hoy:not(.sel){border-color:var(--verde,#F2C200);border-width:2px}
  .tbcal .tc-f{display:flex;align-items:center;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--borde,#e3e3e3)}
  .tbcal .tc-b{font:inherit;font-size:14.5px;font-weight:600;border-radius:10px;padding:9px 14px;cursor:pointer;border:1px solid var(--borde,#e3e3e3);background:#fff;color:var(--texto,#313030)}
  .tbcal .tc-b:hover{background:var(--azulf,#eef4fb)}
  .tbcal .tc-b.pri{background:var(--azul,#1d4f8c);border-color:var(--azul,#1d4f8c);color:#fff}
  .tbcal .tc-b.pri:hover{filter:brightness(1.1)}
  .tbcal .tc-b.bor{margin-left:auto;border-color:transparent;color:var(--mal,#B00C19)}
  .tbcal .tc-b.bor:hover{background:#fdeef0}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deIso = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const hoyCO = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date()); } catch (e) { return iso(new Date()); } };

  let pop = null, inp = null, ver = null, modo = 'dias', foco = null;

  function cerrar(volver) {
    if (!pop) return; pop.remove(); pop = null;
    document.removeEventListener('pointerdown', fuera, true); window.removeEventListener('resize', alCambiar); window.removeEventListener('scroll', alCambiar, true);
    const i = inp; inp = null; if (volver && i) i.focus();
  }
  function fuera(e) { if (pop && !pop.contains(e.target) && e.target !== inp) cerrar(false); }
  function alCambiar(e) { if (pop && e.type === 'scroll' && pop.contains(e.target)) return; cerrar(false); }

  function fijar(v) {
    const i = inp; if (!i) return;
    i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    cerrar(true);
  }
  const permitido = s => (!inp.min || s >= inp.min) && (!inp.max || s <= inp.max);

  function el(tag, attrs, txt) { const e = document.createElement(tag); if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; return e; }

  function pintar(enfocar) {
    if (!pop) return;
    pop.textContent = '';
    const hoy = hoyCO(), val = inp.value, y = ver.getFullYear(), m = ver.getMonth();
    const h = el('div', { class: 'tc-h' });
    const ant = el('button', { type: 'button', class: 'tc-n', 'aria-label': modo === 'dias' ? 'Mes anterior' : 'Año anterior', 'data-c': 'ant' }, '‹');
    const sig = el('button', { type: 'button', class: 'tc-n', 'aria-label': modo === 'dias' ? 'Mes siguiente' : 'Año siguiente', 'data-c': 'sig' }, '›');
    const t = el('button', { type: 'button', class: 'tc-t', 'data-c': 'modo', 'aria-label': modo === 'dias' ? 'Elegir otro mes o año' : 'Volver a los días' }, modo === 'dias' ? `${MES[m]} ${y}` : String(y));
    h.append(t, ant, sig); pop.append(h);
    if (modo === 'dias') {
      const g = el('div', { class: 'tc-g', role: 'grid', 'aria-label': `${MES[m]} ${y}` });
      SEM.forEach(s => g.append(el('div', { class: 'tc-w', 'aria-hidden': 'true' }, s)));
      const ini = new Date(y, m, 1), corr = (ini.getDay() + 6) % 7, d0 = new Date(y, m, 1 - corr);
      const filas = Math.ceil((corr + new Date(y, m + 1, 0).getDate()) / 7);
      if (!foco || foco.slice(0, 7) !== `${y}-${pad(m + 1)}`) foco = val && val.slice(0, 7) === `${y}-${pad(m + 1)}` ? val : (hoy.slice(0, 7) === `${y}-${pad(m + 1)}` ? hoy : `${y}-${pad(m + 1)}-01`);
      for (let i = 0; i < filas * 7; i++) {
        const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), s = iso(d);
        const b = el('button', { type: 'button', class: 'tc-d' + (d.getMonth() !== m ? ' otro' : '') + (s === hoy ? ' hoy' : '') + (s === val ? ' sel' : ''), 'data-d': s, tabindex: s === foco ? '0' : '-1',
          'aria-label': `${SEML[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}${s === hoy ? ', hoy' : ''}` }, String(d.getDate()));
        if (s === val) b.setAttribute('aria-pressed', 'true');
        if (!permitido(s)) b.disabled = true;
        g.append(b);
      }
      pop.append(g);
    } else {
      const g = el('div', { class: 'tc-ms' });
      MES.forEach((n, i) => { const k = `${y}-${pad(i + 1)}`; g.append(el('button', { type: 'button', class: 'tc-m' + (val && val.slice(0, 7) === k ? ' sel' : '') + (hoy.slice(0, 7) === k ? ' hoy' : ''), 'data-m': String(i) }, n.slice(0, 3))); });
      pop.append(g);
    }
    const f = el('div', { class: 'tc-f' });
    const ay = new Date(+hoy.slice(0, 4), +hoy.slice(5, 7) - 1, +hoy.slice(8, 10) - 1);
    const bh = el('button', { type: 'button', class: 'tc-b pri', 'data-d': hoy }, 'Hoy'); if (!permitido(hoy)) bh.disabled = true;
    const ba = el('button', { type: 'button', class: 'tc-b', 'data-d': iso(ay) }, 'Ayer'); if (!permitido(iso(ay))) ba.disabled = true;
    f.append(bh, ba);
    if (!inp.required) f.append(el('button', { type: 'button', class: 'tc-b bor', 'data-c': 'borrar' }, 'Borrar'));
    pop.append(f);
    if (enfocar) { const b = pop.querySelector(modo === 'dias' ? '.tc-d[tabindex="0"]' : '.tc-m.sel, .tc-m.hoy, .tc-m'); if (b) b.focus(); }
  }

  function ubicar() {
    const r = inp.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    let top = r.bottom + 6; if (top + hh > vh - 8 && r.top - hh - 6 > 8) top = r.top - hh - 6; top = Math.max(8, Math.min(top, vh - hh - 8));
    let left = r.left; if (left + w > vw - 8) left = vw - w - 8; left = Math.max(8, left);
    pop.style.top = top + 'px'; pop.style.left = left + 'px';
  }

  function abrir(i, enfocar) {
    if (pop && inp === i) return; cerrar(false);
    inp = i; modo = 'dias'; foco = null;
    const d = deIso(i.value) || deIso(hoyCO()); ver = new Date(d.getFullYear(), d.getMonth(), 1);
    pop = el('div', { class: 'tbcal', role: 'dialog', 'aria-label': 'Elegir fecha' });
    pop.addEventListener('pointerdown', e => { if (!enfocar) e.preventDefault(); });
    pop.addEventListener('click', clic); pop.addEventListener('keydown', tecla);
    document.body.append(pop); pintar(enfocar); ubicar();
    document.addEventListener('pointerdown', fuera, true); window.addEventListener('resize', alCambiar); window.addEventListener('scroll', alCambiar, true);
  }

  function clic(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const kb = e.detail === 0;
    if (b.dataset.d) return fijar(b.dataset.d);
    const c = b.dataset.c;
    if (c === 'borrar') return fijar('');
    if (c === 'modo') { modo = modo === 'dias' ? 'meses' : 'dias'; pintar(kb); ubicar(); return; }
    if (c === 'ant' || c === 'sig') { const s = c === 'ant' ? -1 : 1; ver = modo === 'dias' ? new Date(ver.getFullYear(), ver.getMonth() + s, 1) : new Date(ver.getFullYear() + s, ver.getMonth(), 1); foco = null; pintar(false); ubicar(); return; }
    if (b.dataset.m != null) { ver = new Date(ver.getFullYear(), +b.dataset.m, 1); modo = 'dias'; foco = null; pintar(kb); ubicar(); }
  }

  function tecla(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return cerrar(true); }
    if (e.key === 'Tab') { const fs = [...pop.querySelectorAll('button:not([disabled])')].filter(b => b.tabIndex >= 0); if (!fs.length) return; const a = fs.indexOf(document.activeElement);
      if (e.shiftKey && a <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && a === fs.length - 1) { e.preventDefault(); fs[0].focus(); } return; }
    const d = e.target.closest('.tc-d'); if (!d || modo !== 'dias') return;
    const cur = deIso(d.dataset.d); let n = null;
    if (e.key === 'ArrowLeft') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - 1);
    else if (e.key === 'ArrowRight') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
    else if (e.key === 'ArrowUp') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - 7);
    else if (e.key === 'ArrowDown') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 7);
    else if (e.key === 'PageUp') n = new Date(cur.getFullYear(), cur.getMonth() - 1, cur.getDate());
    else if (e.key === 'PageDown') n = new Date(cur.getFullYear(), cur.getMonth() + 1, cur.getDate());
    else if (e.key === 'Home') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - (cur.getDay() + 6) % 7);
    else if (e.key === 'End') n = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 6 - (cur.getDay() + 6) % 7);
    if (!n) return; e.preventDefault();
    foco = iso(n); ver = new Date(n.getFullYear(), n.getMonth(), 1); pintar(true);
  }

  const esFecha = t => t && t.tagName === 'INPUT' && t.type === 'date' && !t.hasAttribute('data-nativo') && !t.disabled && !t.readOnly;
  document.addEventListener('click', e => { if (esFecha(e.target)) { e.preventDefault(); if (pop && inp === e.target) cerrar(false); else abrir(e.target, false); } });
  document.addEventListener('keydown', e => {
    if (!esFecha(e.target)) return;
    if ((e.altKey && e.key === 'ArrowDown') || e.key === 'F4' || (e.key === 'Enter' && !pop)) { e.preventDefault(); abrir(e.target, true); }
    else if (e.key === 'ArrowDown' && pop && inp === e.target && !e.altKey && !e.ctrlKey) { /* deja que el campo cambie el número */ }
    else if (e.key === 'Escape' && pop) { e.preventDefault(); cerrar(true); }
    else if (e.key === 'Tab' && pop) cerrar(false);
  }, true);
  document.addEventListener('input', e => { if (pop && e.target === inp) { const d = deIso(inp.value); if (d) { ver = new Date(d.getFullYear(), d.getMonth(), 1); foco = null; modo = 'dias'; pintar(false); } } });
})();
